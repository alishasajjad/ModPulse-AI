const { avg } = require('./trendCalculationService')

const HEATED_TOXICITY_THRESHOLD = 0.55
const HEATED_RISK_THRESHOLD = 60
const HIGH_RISK_USER_THRESHOLD = 70
const SPAM_THRESHOLD = 0.6

/**
 * Toxicity & heated discussion analytics from logs.
 */
const analyzeToxicity = (logs) => {
  const heatedDiscussions = logs.filter(
    (l) =>
      l.toxicityScore >= HEATED_TOXICITY_THRESHOLD ||
      l.riskScore >= HEATED_RISK_THRESHOLD ||
      l.recommendedAction === 'Remove',
  ).length

  const spamFlags = logs.filter(
    (l) => l.spamProbability >= SPAM_THRESHOLD || l.recommendedAction === 'Mute',
  ).length

  const highRiskEvents = logs.filter((l) => l.riskScore >= HIGH_RISK_USER_THRESHOLD).length

  const spamActivityPercent =
    logs.length > 0 ? round((spamFlags / logs.length) * 100) : 0

  return {
    avgToxicity: round(avg(logs, 'toxicityScore')),
    avgSpam: round(avg(logs, 'spamProbability')),
    avgAggression: round(avg(logs, 'aggressionLevel')),
    avgRisk: round(avg(logs, 'riskScore')),
    heatedDiscussionCount: heatedDiscussions,
    spamFlags,
    highRiskEvents,
    spamActivityPercent,
    heatedDiscussionRatio: logs.length ? heatedDiscussions / logs.length : 0,
  }
}

/**
 * Count distinct high-risk users from behavior records or log usernames.
 */
const countHighRiskUsers = (behaviorRecords, logs) => {
  if (behaviorRecords.length) {
    return behaviorRecords.filter(
      (b) => b.riskLevel === 'high' || b.riskLevel === 'critical',
    ).length
  }

  const risky = new Set()
  logs.forEach((l) => {
    if (l.riskScore >= HIGH_RISK_USER_THRESHOLD && l.username) {
      risky.add(l.username)
    }
  })
  return risky.size || Math.min(logs.filter((l) => l.riskScore >= HIGH_RISK_USER_THRESHOLD).length, 50)
}

const buildActivityHeatmap = (logs) => {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const hours = [6, 12, 18, 24]
  const grid = []

  days.forEach((day, di) => {
    hours.forEach((hour) => {
      const cellLogs = logs.filter((l) => {
        const d = new Date(l.createdAt)
        const dayIdx = (d.getDay() + 6) % 7
        const h = d.getHours()
        const hourBucket = h < 9 ? 6 : h < 15 ? 12 : h < 21 ? 18 : 24
        return dayIdx === di && hourBucket === hour
      })
      grid.push({
        day,
        hour: hour === 24 ? '12a' : `${hour === 6 ? '6' : hour}p`,
        intensity: cellLogs.length
          ? Math.round(avg(cellLogs, 'toxicityScore') * 100)
          : 0,
        activity: cellLogs.length,
      })
    })
  })

  return grid
}

const round = (n) => Math.round(n * 1000) / 1000

module.exports = {
  analyzeToxicity,
  countHighRiskUsers,
  buildActivityHeatmap,
  HEATED_TOXICITY_THRESHOLD,
}
