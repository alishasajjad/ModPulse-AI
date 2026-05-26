const ModerationQueue = require('../models/ModerationQueue')
const CopilotRecommendation = require('../models/CopilotRecommendation')
const ModeratorAction = require('../models/ModeratorAction')
const ModeratorWorkload = require('../models/ModeratorWorkload')
const AIInterventionLog = require('../models/AIInterventionLog')
const { analyzeReport } = require('./reportAnalyzerService')
const { calculateQueuePriorityScore, priorityToRiskLabel } = require('../utils/queueScoring')
const { calculateEfficiencyScore } = require('../utils/moderatorEfficiency')
const { MODERATORS } = require('./workloadService')

const SEED_QUEUE = [
  {
    queueId: 'Q-1001',
    username: 'u/throwaway_toxic_92',
    subreddit: 'r/gaming',
    content: 'You are all worthless [idiots] and nobody wants you here. Go [die] already.',
    toxicityScore: 0.96,
    spamProbability: 0.12,
    aggressionLevel: 0.88,
    riskScore: 94,
    aiConfidence: 0.98,
    reportCount: 8,
  },
  {
    queueId: 'Q-1002',
    username: 'u/crypto_moon_shill',
    subreddit: 'r/technology',
    content: 'GUARANTEED 1000x returns! DM me now for exclusive crypto alpha. Link in bio 🚀🚀🚀',
    toxicityScore: 0.34,
    spamProbability: 0.94,
    riskScore: 82,
    aiConfidence: 0.97,
    reportCount: 12,
  },
  {
    queueId: 'Q-1003',
    username: 'u/drama_starter_44',
    subreddit: 'r/AskReddit',
    content: 'This entire thread is [stupid] and everyone here is a [moron]. Fight me.',
    toxicityScore: 0.78,
    spamProbability: 0.08,
    riskScore: 76,
    aiConfidence: 0.91,
    reportCount: 5,
  },
  {
    queueId: 'Q-1004',
    username: 'u/onlyfans_spam_bot',
    subreddit: 'r/gaming',
    content: 'Check my profile for exclusive content 😈 Free trial for first 100 users!!!',
    toxicityScore: 0.22,
    spamProbability: 0.89,
    riskScore: 68,
    aiConfidence: 0.95,
    reportCount: 6,
  },
  {
    queueId: 'Q-1005',
    username: 'u/political_troll_x',
    subreddit: 'r/worldnews',
    content: 'All [politicians] are corrupt liars. [Violence] is the only answer at this point.',
    toxicityScore: 0.91,
    spamProbability: 0.15,
    aggressionLevel: 0.75,
    riskScore: 92,
    aiConfidence: 0.93,
    reportCount: 15,
    isEscalated: true,
    threatLinked: true,
  },
  {
    queueId: 'Q-1006',
    username: 'u/mild_critic_12',
    subreddit: 'r/science',
    content: 'This study is [flawed] and the authors clearly did not read the methodology section.',
    toxicityScore: 0.52,
    spamProbability: 0.05,
    riskScore: 38,
    aiConfidence: 0.72,
    reportCount: 2,
  },
]

const SEED_RECOMMENDATIONS = [
  { recommendationId: 'REC-1', type: 'escalation', title: 'Escalate r/worldnews incident', body: 'u/political_troll_x shows 340% toxicity velocity. 73% probability of thread brigading within 2 hours.', action: 'Escalate to senior mod', risk: 'critical', subreddit: 'r/worldnews', priorityScore: 95, confidence: 0.92 },
  { recommendationId: 'REC-2', type: 'automation', title: 'Enable auto-remove for crypto spam', body: 'Current campaign matches template #SPAM-2847 with 98.2% confidence across 12 subreddits.', action: 'Enable auto-remove', risk: 'high', priorityScore: 88, confidence: 0.96, autoEligible: true },
  { recommendationId: 'REC-3', type: 'warning', title: 'Community safety alert — r/gaming', body: 'Toxic reply chain depth reached 5 levels. Recommend thread lock before escalation spreads.', action: 'Lock thread', risk: 'high', subreddit: 'r/gaming', priorityScore: 82, confidence: 0.85 },
  { recommendationId: 'REC-4', type: 'efficiency', title: 'Batch process spam network', body: '23 linked accounts identified. Single action can neutralize entire OnlyFans bot network.', action: 'Batch ban', risk: 'medium', priorityScore: 75, confidence: 0.88 },
]

const seedCopilotData = async ({ force = false } = {}) => {
  const queueCount = await ModerationQueue.countDocuments()
  if (queueCount >= 5 && !force) {
    return { seeded: false, message: 'Copilot data exists', queueCount }
  }

  if (force) {
    await Promise.all([
      ModerationQueue.deleteMany({}),
      CopilotRecommendation.deleteMany({}),
      ModeratorAction.deleteMany({}),
      ModeratorWorkload.deleteMany({}),
      AIInterventionLog.deleteMany({}),
    ])
  }

  for (const item of SEED_QUEUE) {
    const analysis = analyzeReport(item, { threatActive: item.threatLinked })
    const priorityScore = calculateQueuePriorityScore({
      toxicityScore: item.toxicityScore,
      spamProbability: item.spamProbability,
      riskScore: item.riskScore,
      reportCount: item.reportCount,
      isEscalated: item.isEscalated,
      threatLinked: item.threatLinked,
    })

    await ModerationQueue.findOneAndUpdate(
      { queueId: item.queueId },
      {
        ...item,
        toxicKeywords: analysis.toxicKeywords,
        aiExplanation: analysis.aiExplanation,
        suggestedAction: analysis.suggestedAction,
        priorityScore,
        risk: priorityToRiskLabel(priorityScore),
        status: item.isEscalated ? 'escalated' : 'pending',
        createdAt: new Date(Date.now() - Math.random() * 600000),
      },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
    )
  }

  for (const rec of SEED_RECOMMENDATIONS) {
    await CopilotRecommendation.findOneAndUpdate(
      { recommendationId: rec.recommendationId },
      rec,
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
    )
  }

  const actionTypes = ['Remove Content', 'Warn User', 'Mute User', 'Ban User', 'Lock Thread']
  for (let i = 0; i < 12; i++) {
    await ModeratorAction.findOneAndUpdate(
      { actionId: `ACT-SEED-${i}` },
      {
      actionId: `ACT-SEED-${i}`,
      queueId: SEED_QUEUE[i % SEED_QUEUE.length].queueId,
      moderatorId: MODERATORS[i % MODERATORS.length].moderatorId,
      moderatorName: MODERATORS[i % MODERATORS.length].moderatorName,
      actionType: actionTypes[i % actionTypes.length],
      subreddit: SEED_QUEUE[i % SEED_QUEUE.length].subreddit,
      targetUsername: SEED_QUEUE[i % SEED_QUEUE.length].username,
      executedBy: i % 3 === 0 ? 'copilot_auto' : 'moderator',
      aiRecommended: true,
      confidence: 0.85 + Math.random() * 0.1,
      createdAt: new Date(Date.now() - i * 3600000),
      },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
    )
  }

  for (const mod of MODERATORS) {
    const actionsCompleted = 50 + Math.floor(Math.random() * 60)
    await ModeratorWorkload.findOneAndUpdate(
      { moderatorId: mod.moderatorId, period: 'daily' },
      {
      ...mod,
      period: 'daily',
      periodStart: new Date(),
      actionsCompleted,
      pendingAssigned: 8 + Math.floor(Math.random() * 15),
      avgResponseMinutes: 15 + Math.floor(Math.random() * 25),
      accuracyRate: 0.92 + Math.random() * 0.06,
      escalationRate: 0.05 + Math.random() * 0.1,
      efficiencyScore: calculateEfficiencyScore({
        actionsCompleted,
        avgResponseMinutes: 20,
        accuracyRate: 0.95,
      }),
      overloaded: false,
      subreddits: ['r/gaming', 'r/technology', 'r/worldnews'],
      timeline: [
        { hour: '6a', actions: 8, pending: 5 },
        { hour: '12p', actions: 22, pending: 14 },
        { hour: '6p', actions: 18, pending: 9 },
      ],
      },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
    )
  }

  await AIInterventionLog.findOneAndUpdate(
    { interventionId: 'INT-SEED-1' },
    {
    interventionId: 'INT-SEED-1',
    queueId: 'Q-1005',
    subreddit: 'r/worldnews',
    interventionType: 'escalation',
    recommendedAction: 'Escalate',
    executedAction: 'Escalate Threat',
    triggerReason: 'Critical toxicity + threat link',
    aiSummary: 'Auto-escalated due to violence incitement and active threat context',
    confidence: 0.93,
    severity: 'Critical',
    autoExecuted: false,
    },
    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
  )

  return { seeded: true, queue: SEED_QUEUE.length, recommendations: SEED_RECOMMENDATIONS.length }
}

module.exports = { seedCopilotData }
