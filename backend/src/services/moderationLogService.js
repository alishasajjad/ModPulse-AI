const ModerationLog = require('../models/ModerationLog')
const MODERATION_SOURCES = ModerationLog.MODERATION_SOURCES || [
  'api',
  'reddit',
  'devvit',
  'mock',
  'sandbox',
  'appeal',
  'copilot',
  'simulation',
  'automation',
  'realtime',
]

const normalizeSource = (source) => {
  if (source && MODERATION_SOURCES.includes(source)) return source
  return 'api'
}

const saveModerationLog = async (analysis) => {
  const log = await ModerationLog.create({
    commentText: analysis.commentText,
    toxicityScore: analysis.toxicityScore,
    spamProbability: analysis.spamProbability,
    aggressionLevel: analysis.aggressionLevel,
    sentiment: analysis.sentiment,
    riskScore: analysis.riskScore,
    recommendedAction: analysis.recommendedAction,
    analysisProvider: analysis.analysisProvider,
    subreddit: analysis.subreddit || 'r/platform',
    username: analysis.username || null,
    redditCommentId: analysis.redditCommentId,
    redditPostId: analysis.redditPostId,
    redditEventId: analysis.redditEventId,
    source: normalizeSource(analysis.source),
  })

  return log
}

const getLogsInRange = async ({ subreddit, since, limit = 5000 }) => {
  const query = { createdAt: { $gte: since } }
  if (subreddit && subreddit !== 'all') {
    query.subreddit = subreddit
  }
  return ModerationLog.find(query).sort({ createdAt: -1 }).limit(limit).select('-__v')
}

const getRecentLogs = async (limit = 20) => {
  return ModerationLog.find()
    .sort({ createdAt: -1 })
    .limit(limit)
    .select('-__v')
}

const getLogById = async (id) => {
  return ModerationLog.findById(id).select('-__v')
}

module.exports = {
  saveModerationLog,
  getRecentLogs,
  getLogById,
  getLogsInRange,
  normalizeSource,
}
