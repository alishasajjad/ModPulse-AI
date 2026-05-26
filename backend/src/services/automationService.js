const PlatformSettings = require('../models/PlatformSettings')
const ModerationLog = require('../models/ModerationLog')
const { runModerationPipeline } = require('./moderationPipelineService')
const { executeAction } = require('./moderatorActionService')
const { createNotification } = require('./notificationService')
const { createAuditLog } = require('./auditService')

const evaluateAutoActions = async (analysis, settings, context = {}) => {
  const actions = []
  const ai = settings?.ai || {}

  if (
    ai.autoRemoveEnabled &&
    analysis.toxicityScore >= (ai.toxicityThreshold ?? 0.85) &&
    analysis.riskScore >= 80
  ) {
    actions.push({
      type: 'Remove Content',
      auto: true,
      reason: `Toxicity ${(analysis.toxicityScore * 100).toFixed(0)}% exceeds threshold`,
    })
  }

  if (ai.autoLockThreads && analysis.riskScore >= 90 && context.raidActive) {
    actions.push({ type: 'Lock Thread', auto: true, reason: 'Raid conditions detected' })
  }

  if (analysis.spamProbability >= (ai.spamThreshold ?? 0.75)) {
    actions.push({
      type: 'Escalate Threat',
      auto: false,
      reason: 'Coordinated spam pattern — human review required',
    })
  }

  return actions
}

const runScheduledScan = async (userId) => {
  const settings = await PlatformSettings.findOne({ userId })
  const since = new Date(Date.now() - 15 * 60 * 1000)
  const logs = await ModerationLog.find({ createdAt: { $gte: since } })
    .sort({ riskScore: -1 })
    .limit(50)
    .lean()

  let autoExecuted = 0
  const summaries = []

  for (const log of logs) {
    const analysis = {
      toxicityScore: log.toxicityScore,
      spamProbability: log.spamProbability,
      riskScore: log.riskScore,
      recommendedAction: log.recommendedAction,
    }

    const actions = await evaluateAutoActions(analysis, settings)
    for (const action of actions) {
      if (action.auto && settings?.ai?.humanApprovalQueue === false) {
        await executeAction({
          actionType: action.type,
          moderatorId: String(userId),
          moderatorName: 'AI Automation',
          notes: action.reason,
          autoExecute: true,
        })
        autoExecuted += 1
      } else if (action.auto) {
        summaries.push({ logId: log._id, pending: action.type, reason: action.reason })
      }
    }
  }

  if (autoExecuted > 0) {
    await createNotification({
      userId,
      type: 'ai_action',
      title: 'AI automation executed',
      message: `${autoExecuted} auto-actions applied`,
      severity: 'medium',
    })
  }

  await createAuditLog({
    entityType: 'moderation',
    entityId: String(userId),
    action: 'scheduled_ai_scan',
    actorId: String(userId),
    actorName: 'Automation',
    metadata: { autoExecuted, pending: summaries.length },
  })

  return { scanned: logs.length, autoExecuted, pendingApproval: summaries }
}

const generateModerationSummary = async (subreddit = 'all', range = '24h') => {
  const since = new Date(Date.now() - (range === '24h' ? 86400_000 : 604800_000))
  const query = { createdAt: { $gte: since } }
  if (subreddit !== 'all') query.subreddit = subreddit

  const [total, highRisk, removed] = await Promise.all([
    ModerationLog.countDocuments(query),
    ModerationLog.countDocuments({ ...query, riskScore: { $gte: 70 } }),
    ModerationLog.countDocuments({ ...query, recommendedAction: 'Remove' }),
  ])

  return {
    subreddit,
    range,
    totalAnalyzed: total,
    highRisk,
    recommendedRemovals: removed,
    summary: `Analyzed ${total} items; ${highRisk} high-risk; ${removed} removal recommendations.`,
    generatedAt: new Date().toISOString(),
  }
}

module.exports = {
  evaluateAutoActions,
  runScheduledScan,
  generateModerationSummary,
}
