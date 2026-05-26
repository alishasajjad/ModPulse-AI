const UserBehaviorAnalytics = require('../models/UserBehaviorAnalytics')

const getBehaviorBySubreddit = async (subreddit, limit = 50) => {
  const query = subreddit && subreddit !== 'all' ? { subreddit } : {}
  return UserBehaviorAnalytics.find(query).sort({ avgToxicity: -1 }).limit(limit).lean()
}

const summarizeBehavior = (records) => {
  const byType = {}
  records.forEach((r) => {
    byType[r.behaviorType] = (byType[r.behaviorType] || 0) + 1
  })
  return {
    total: records.length,
    byType,
    highRisk: records.filter((r) => r.riskLevel === 'high' || r.riskLevel === 'critical').length,
  }
}

const formatForApi = (records) =>
  records.map((r) => ({
    userId: r.userId,
    username: r.username,
    subreddit: r.subreddit,
    behaviorType: r.behaviorType,
    riskLevel: r.riskLevel,
    activityCount: r.activityCount,
    avgToxicity: r.avgToxicity,
    avgSpam: r.avgSpam,
    avgAggression: r.avgAggression,
    violationCount: r.violationCount,
    trend: r.trend,
    lastActivityAt: r.lastActivityAt,
    recommendedAction: r.recommendedAction,
    anomalyFlags: r.anomalyFlags,
  }))

module.exports = {
  getBehaviorBySubreddit,
  summarizeBehavior,
  formatForApi,
}
