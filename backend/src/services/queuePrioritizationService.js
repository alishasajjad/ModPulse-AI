const ModerationQueue = require('../models/ModerationQueue')
const { prioritizeQueueItems } = require('../utils/moderationPrioritization')
const { analyzeReport } = require('./reportAnalyzerService')

const formatQueueItemForApi = (item) => ({
  id: item.queueId || item._id,
  queueId: item.queueId,
  user: item.username,
  community: item.subreddit,
  content: item.content,
  toxicKeywords: item.toxicKeywords || [],
  toxicity: item.toxicityScore,
  aiConfidence: item.aiConfidence,
  spamScore: item.spamProbability,
  risk: item.risk,
  priorityScore: item.priorityScore,
  status: item.status,
  reportCount: item.reportCount,
  timestamp: item.createdAt ? new Date(item.createdAt).getTime() : Date.now(),
  aiExplanation: item.aiExplanation,
  suggestedAction: item.suggestedAction,
  assignedModerator: item.assignedModerator,
  threatLinked: item.threatLinked,
  isEscalated: item.isEscalated,
})

const getPrioritizedQueue = async ({ subreddit = 'all', limit = 50, status = 'pending' } = {}) => {
  const query = {}
  if (status) query.status = status === 'all' ? { $in: ['pending', 'in_review', 'escalated'] } : status
  if (subreddit && subreddit !== 'all') query.subreddit = subreddit

  let items = await ModerationQueue.find(query).sort({ priorityScore: -1 }).limit(limit).lean()

  if (!items.length) return []

  const reprioritized = prioritizeQueueItems(items)
  return reprioritized.map(formatQueueItemForApi)
}

const buildQueueFromLogs = async (logs, context = {}) => {
  return logs.slice(0, 30).map((log, i) => {
    const analysis = analyzeReport(
      {
        content: log.commentText,
        toxicityScore: log.toxicityScore,
        spamProbability: log.spamProbability,
        aggressionLevel: log.aggressionLevel,
        riskScore: log.riskScore,
        username: log.username,
        subreddit: log.subreddit,
      },
      context,
    )

    return {
      queueId: `Q-${log._id}`,
      moderationLogId: log._id,
      username: log.username || `u/user_${i}`,
      subreddit: log.subreddit,
      content: log.commentText,
      ...analysis,
      status: log.riskScore >= 80 ? 'escalated' : 'pending',
      reportCount: Math.max(1, Math.floor(log.riskScore / 20)),
      threatLinked: log.riskScore >= 70,
    }
  })
}

module.exports = {
  getPrioritizedQueue,
  buildQueueFromLogs,
  formatQueueItemForApi,
}
