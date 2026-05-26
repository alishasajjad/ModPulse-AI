const ModerationLog = require('../models/ModerationLog')
const ModerationQueue = require('../models/ModerationQueue')
const { getRangeMs } = require('./trendCalculationService')
const { getPrioritizedQueue, buildQueueFromLogs } = require('./queuePrioritizationService')
const { analyzeReport } = require('./reportAnalyzerService')
const {
  getActiveRecommendations,
  generateDynamicRecommendations,
} = require('./recommendationService')
const { getRecentActions, executeAction } = require('./moderatorActionService')
const { getWorkloadAnalytics } = require('./workloadService')
const { generateCopilotInsights } = require('./copilotInsightsService')
const { prioritizeQueueItems } = require('../utils/moderationPrioritization')
const { emitRecommendation, emitIntervention } = require('./copilotRealtimeService')

let queueSynced = false

const syncQueueFromLogs = async () => {
  if (queueSynced) return
  const count = await ModerationQueue.countDocuments()
  if (count >= 5) return

  const logs = await ModerationLog.find().sort({ riskScore: -1 }).limit(20).lean()
  if (!logs.length) return

  const built = await buildQueueFromLogs(logs)
  const prioritized = prioritizeQueueItems(built)

  for (const item of prioritized) {
    const exists = await ModerationQueue.findOne({ queueId: item.queueId })
    if (!exists) {
      await ModerationQueue.create({
        ...item,
        status: item.status || 'pending',
      })
    }
  }
  queueSynced = true
}

const getQueue = async ({ subreddit = 'all', limit = 50, status } = {}) => {
  await syncQueueFromLogs()

  const queue = await getPrioritizedQueue({ subreddit, limit, status: status || 'pending' })
  const escalated = status === 'all'
    ? await getPrioritizedQueue({ subreddit, limit: 10, status: 'escalated' })
    : []

  const allItems = [...queue, ...escalated.filter((e) => !queue.find((q) => q.id === e.id))]

  return {
    subreddit,
    total: allItems.length,
    pending: allItems.filter((q) => q.status === 'pending').length,
    escalated: allItems.filter((q) => q.status === 'escalated').length,
    queue: allItems,
    items: allItems,
  }
}

const getReports = async ({ subreddit = 'all', range = '24h', limit = 30 } = {}) => {
  const since = new Date(Date.now() - getRangeMs(range))
  const query = { createdAt: { $gte: since } }
  if (subreddit && subreddit !== 'all') query.subreddit = subreddit

  const logs = await ModerationLog.find(query).sort({ riskScore: -1 }).limit(limit).lean()
  const queueItems = await ModerationQueue.find(
    subreddit !== 'all' ? { subreddit } : {},
  )
    .sort({ priorityScore: -1 })
    .limit(limit)
    .lean()

  const reports = queueItems.length
    ? queueItems.map((item) => {
        const analysis = analyzeReport(item, { threatActive: item.threatLinked })
        return {
          id: item.queueId,
          queueId: item.queueId,
          user: item.username,
          subreddit: item.subreddit,
          content: item.content,
          reportCount: item.reportCount,
          reportReasons: item.reportReasons || analysis.reportReasons,
          riskScore: item.riskScore,
          priorityScore: item.priorityScore,
          risk: item.risk,
          status: item.status,
          ...analysis,
          timestamp: item.createdAt,
        }
      })
    : logs.map((log, i) => {
        const analysis = analyzeReport({
          content: log.commentText,
          toxicityScore: log.toxicityScore,
          spamProbability: log.spamProbability,
          riskScore: log.riskScore,
          username: log.username,
          subreddit: log.subreddit,
        })
        return {
          id: log._id,
          user: log.username || `u/reporter_${i}`,
          subreddit: log.subreddit,
          content: log.commentText,
          reportCount: 1,
          ...analysis,
          timestamp: log.createdAt,
        }
      })

  return {
    subreddit,
    range,
    total: reports.length,
    reports,
    summary: {
      critical: reports.filter((r) => r.risk === 'critical' || r.riskScore >= 85).length,
      high: reports.filter((r) => r.risk === 'high').length,
      autoEligible: reports.filter((r) => r.autoEligible).length,
    },
  }
}

const getRecommendations = async ({ subreddit = 'all' } = {}) => {
  const stored = await getActiveRecommendations({ subreddit })
  const queueData = await getQueue({ subreddit, limit: 30 })
  const dynamic = generateDynamicRecommendations({
    queue: queueData.queue,
    threatData: { activeRaids: 1 },
    communityMood: 'Heated',
  })

  const merged = [
    ...stored,
    ...dynamic.filter((d) => !stored.find((s) => s.title === d.title)),
  ]

  merged.slice(0, 3).forEach((rec) => emitRecommendation(rec))

  return {
    subreddit,
    total: merged.length,
    recommendations: merged,
    aiRecommendations: merged,
  }
}

const getActions = async (query = {}) => {
  const actions = await getRecentActions(query)
  return {
    total: actions.length,
    actions,
    oneClickActions: [
      'Remove Content',
      'Warn User',
      'Mute User',
      'Ban User',
      'Lock Thread',
      'Enable Slow Mode',
      'Escalate Threat',
    ],
  }
}

const postAction = async (body) => {
  const result = await executeAction({
    queueId: body.queueId,
    actionType: body.actionType,
    moderatorId: body.moderatorId,
    moderatorName: body.moderatorName,
    notes: body.notes,
    autoExecute: body.autoExecute,
  })

  emitIntervention({
    interventionId: result.intervention.interventionId,
    actionType: body.actionType,
    queueId: body.queueId,
    severity: body.actionType.includes('Ban') || body.actionType.includes('Escalate') ? 'High' : 'Moderate',
  })

  return {
    success: true,
    action: {
      id: result.action.actionId,
      actionType: result.action.actionType,
      queueId: result.action.queueId,
      executedBy: result.action.executedBy,
      timestamp: result.action.createdAt,
    },
    intervention: {
      id: result.intervention.interventionId,
      type: result.intervention.interventionType,
    },
  }
}

const getWorkload = async () => {
  return getWorkloadAnalytics()
}

const getInsights = async ({ subreddit = 'all', range = '24h' } = {}) => {
  const queueData = await getQueue({ subreddit, limit: 30 })
  const workload = await getWorkloadAnalytics()

  let communityData = null
  let threatData = null
  try {
    const communityIntelligenceService = require('./communityIntelligenceService')
    const threatDetectionService = require('./threatDetectionService')
    communityData = await communityIntelligenceService.getCommunityInsights({ subreddit, range })
    threatData = await threatDetectionService.getThreatOverview({ subreddit, range })
  } catch {
    // optional integration
  }

  return generateCopilotInsights({
    queue: queueData.queue,
    workload,
    communityData,
    threatData,
    subreddit,
    range,
  })
}

module.exports = {
  getQueue,
  getReports,
  getRecommendations,
  getActions,
  postAction,
  getWorkload,
  getInsights,
}
