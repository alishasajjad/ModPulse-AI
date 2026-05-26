const SuspiciousUser = require('../models/SuspiciousUser')

const getHighRiskUsers = async (subreddit, limit = 20) => {
  const query = { isActive: true }
  if (subreddit && subreddit !== 'all') {
    query.communities = subreddit
  }

  const users = await SuspiciousUser.find(query)
    .sort({ riskScore: -1 })
    .limit(limit)
    .lean()

  return users.map(formatUserForApi)
}

const formatUserForApi = (u) => ({
  userId: u.userId,
  user: u.username,
  username: u.username,
  classification: u.classification,
  risk: u.riskScore,
  riskScore: u.riskScore,
  severity: u.severity,
  communities: u.communities?.length || 0,
  communityList: u.communities,
  pattern: u.pattern,
  lastActivity: formatRelativeTime(u.lastActivityAt),
  lastActivityAt: u.lastActivityAt,
  action: u.recommendedAction,
  behaviorFlags: u.behaviorFlags,
  trend: u.trend,
})

const formatRelativeTime = (date) => {
  if (!date) return 'unknown'
  const diff = Date.now() - new Date(date).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  return `${Math.floor(hours / 24)}d ago`
}

const detectHighRiskFromLogs = (logs) => {
  const byUser = {}

  logs.forEach((l) => {
    if (!l.username) return
    if (!byUser[l.username]) {
      byUser[l.username] = {
        username: l.username,
        count: 0,
        totalRisk: 0,
        totalToxicity: 0,
        subreddits: new Set(),
      }
    }
    const u = byUser[l.username]
    u.count += 1
    u.totalRisk += l.riskScore
    u.totalToxicity += l.toxicityScore
    u.subreddits.add(l.subreddit)
  })

  return Object.values(byUser)
    .map((u) => ({
      username: u.username,
      riskScore: Math.min(100, Math.round(u.totalRisk / u.count + u.count * 2)),
      activityCount: u.count,
      avgToxicity: u.totalToxicity / u.count,
      communities: [...u.subreddits],
    }))
    .filter((u) => u.riskScore >= 70)
    .sort((a, b) => b.riskScore - a.riskScore)
}

module.exports = {
  getHighRiskUsers,
  detectHighRiskFromLogs,
  formatUserForApi,
}
