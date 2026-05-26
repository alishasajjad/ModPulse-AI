const ModerationLog = require('../models/ModerationLog')
const CommunityStats = require('../models/CommunityStats')
const UserBehaviorAnalytics = require('../models/UserBehaviorAnalytics')

const SUBREDDITS = [
  'r/technology',
  'r/gaming',
  'r/worldnews',
  'r/AskReddit',
  'r/science',
  'r/politics',
]

const SAMPLE_COMMENTS = {
  positive: [
    'Thanks for sharing this guide, really helpful!',
    'Great discussion, learned a lot from this thread.',
    'Appreciate the mods keeping this community clean.',
  ],
  neutral: [
    'I think the update has pros and cons worth discussing.',
    'Has anyone tried the new feature yet?',
    'Interesting perspective on this topic.',
  ],
  negative: [
    'This is stupid and everyone here is wrong.',
    'You people are idiots, worst community ever.',
    'I hope something bad happens to people like you.',
  ],
  spam: [
    'DM me for guaranteed crypto returns https://scam.link',
    'Check my OnlyFans for exclusive content!!!',
    'CLICK HERE for free money 🚀🚀🚀',
  ],
}

const BEHAVIOR_SEED = [
  { userId: 'u_modpulse_1', username: 'u/constructive_user', subreddit: 'r/science', behaviorType: 'constructive', riskLevel: 'low', activityCount: 124, avgToxicity: 0.08 },
  { userId: 'u_modpulse_2', username: 'u/gamer_active', subreddit: 'r/gaming', behaviorType: 'debate', riskLevel: 'medium', activityCount: 89, avgToxicity: 0.42 },
  { userId: 'u_modpulse_3', username: 'u/toxic_repeat', subreddit: 'r/worldnews', behaviorType: 'toxic_repeat', riskLevel: 'critical', activityCount: 34, avgToxicity: 0.78 },
  { userId: 'u_modpulse_4', username: 'u/spam_bot_99', subreddit: 'r/technology', behaviorType: 'spam_bot', riskLevel: 'high', activityCount: 156, avgToxicity: 0.2, avgSpam: 0.92 },
  { userId: 'u_modpulse_5', username: 'u/new_surge', subreddit: 'r/AskReddit', behaviorType: 'new_user_surge', riskLevel: 'medium', activityCount: 45, avgToxicity: 0.35 },
]

const randomFrom = (arr) => arr[Math.floor(Math.random() * arr.length)]

const generateLogEntry = (subreddit, hoursAgo) => {
  const roll = Math.random()
  let pool = SAMPLE_COMMENTS.neutral
  let toxicity = 0.15 + Math.random() * 0.15
  let spam = Math.random() * 0.1
  let aggression = Math.random() * 0.1
  let sentiment = 'neutral'
  let risk = 15 + Math.random() * 20
  let action = 'Safe'

  if (roll < 0.35) {
    pool = SAMPLE_COMMENTS.positive
    toxicity = Math.random() * 0.15
    sentiment = 'positive'
    risk = 5 + Math.random() * 15
    action = 'Safe'
  } else if (roll < 0.55) {
    pool = SAMPLE_COMMENTS.negative
    toxicity = 0.5 + Math.random() * 0.45
    aggression = 0.4 + Math.random() * 0.5
    sentiment = 'negative'
    risk = 55 + Math.random() * 40
    action = toxicity > 0.8 ? 'Remove' : 'Warn'
  } else if (roll < 0.7) {
    pool = SAMPLE_COMMENTS.spam
    spam = 0.7 + Math.random() * 0.25
    toxicity = 0.2 + Math.random() * 0.2
    sentiment = 'neutral'
    risk = 50 + Math.random() * 30
    action = 'Mute'
  }

  const createdAt = new Date(Date.now() - hoursAgo * 3600000)

  return {
    commentText: randomFrom(pool),
    toxicityScore: round(toxicity),
    spamProbability: round(spam),
    aggressionLevel: round(aggression),
    sentiment,
    riskScore: round(risk),
    recommendedAction: action,
    analysisProvider: 'seed',
    subreddit,
    username: `u/user_${Math.floor(Math.random() * 9999)}`,
    createdAt,
    updatedAt: createdAt,
  }
}

const seedCommunityData = async ({ force = false } = {}) => {
  const logCount = await ModerationLog.countDocuments()
  if (logCount >= 50 && !force) {
    return { seeded: false, message: 'Data already exists', logCount }
  }

  if (force) {
    await ModerationLog.deleteMany({ analysisProvider: 'seed' })
    await CommunityStats.deleteMany({})
    await UserBehaviorAnalytics.deleteMany({})
  }

  const logs = []
  for (let h = 0; h < 168; h += 2) {
    const sub = randomFrom(SUBREDDITS)
    logs.push(generateLogEntry(sub, h))
  }
  await ModerationLog.insertMany(logs)

  const now = new Date()
  for (const sub of SUBREDDITS) {
    for (let d = 6; d >= 0; d--) {
      const dayStart = new Date(now)
      dayStart.setDate(dayStart.getDate() - d)
      dayStart.setHours(0, 0, 0, 0)
      const dayEnd = new Date(dayStart)
      dayEnd.setHours(23, 59, 59, 999)

      const subLogs = logs.filter((l) => l.subreddit === sub)
      const avgTox =
        subLogs.reduce((s, l) => s + l.toxicityScore, 0) / Math.max(1, subLogs.length)

      await CommunityStats.create({
        subreddit: sub,
        period: 'daily',
        periodStart: dayStart,
        periodEnd: dayEnd,
        totalComments: 800 + Math.floor(Math.random() * 4000),
        moderationActions: 20 + Math.floor(Math.random() * 80),
        avgToxicity: round(avgTox),
        avgSpam: round(0.1 + Math.random() * 0.2),
        avgAggression: round(0.15 + Math.random() * 0.25),
        avgRiskScore: round(25 + Math.random() * 35),
        positiveSentimentRatio: round(0.4 + Math.random() * 0.3),
        negativeSentimentRatio: round(0.1 + Math.random() * 0.25),
        heatedDiscussions: Math.floor(Math.random() * 8),
        spamFlags: Math.floor(Math.random() * 15),
        healthScore: round(70 + Math.random() * 25),
        stabilityScore: round(65 + Math.random() * 30),
        engagementScore: round(60 + Math.random() * 35),
      })
    }
  }

  for (const b of BEHAVIOR_SEED) {
    await UserBehaviorAnalytics.create({
      ...b,
      avgSpam: b.avgSpam ?? round(Math.random() * 0.3),
      avgAggression: round(Math.random() * 0.5),
      violationCount: b.riskLevel === 'critical' ? 12 : Math.floor(Math.random() * 5),
      trend: randomFrom(['up', 'down', 'stable']),
      lastActivityAt: new Date(Date.now() - Math.random() * 86400000 * 3),
      recommendedAction: b.riskLevel === 'critical' ? 'Permanent ban' : 'Monitor',
      anomalyFlags: b.behaviorType === 'spam_bot' ? ['duplicate_content', 'bot_timing'] : [],
    })
  }

  return { seeded: true, logCount: logs.length, subreddits: SUBREDDITS.length }
}

const round = (n) => Math.round(n * 1000) / 1000

module.exports = { seedCommunityData, SUBREDDITS }
