const { scoreToSeverity } = require('./threatSeverity')

/**
 * Raid severity from inbound velocity, new accounts, and block rate.
 */
const calculateRaidSeverity = ({
  incomingRate = 0,
  newAccountRatio = 0,
  blockedRatio = 0,
  durationMinutes = 0,
  participantCount = 0,
}) => {
  const velocityScore = Math.min(40, incomingRate * 0.4)
  const accountScore = newAccountRatio * 25
  const penetrationScore = (1 - blockedRatio) * 20
  const scaleScore = Math.min(15, participantCount * 0.3)

  const raw = velocityScore + accountScore + penetrationScore + scaleScore
  const score = Math.min(100, Math.round(raw))

  return {
    score,
    severity: scoreToSeverity(score),
    incomingRate,
    blockedRatio: round(blockedRatio),
    durationMinutes,
    participantCount,
    emergency: score >= 85 || (incomingRate >= 80 && durationMinutes <= 10),
  }
}

const buildRaidTrafficSeries = (raidLog, buckets = 7) => {
  if (raidLog?.trafficSeries?.length) return raidLog.trafficSeries

  const peak = raidLog?.peakIncomingRate || 120
  const labels = ['0m', '2m', '4m', '6m', '8m', '10m', '12m'].slice(0, buckets)

  return labels.map((time, i) => {
    const factor = Math.sin((i / buckets) * Math.PI)
    const incoming = Math.round(peak * factor * (0.3 + Math.random() * 0.7))
    const blocked = Math.round(incoming * (raidLog?.blockedRatio || 0.88))
    return { time, incoming, blocked }
  })
}

const round = (n) => Math.round(n * 1000) / 1000

module.exports = {
  calculateRaidSeverity,
  buildRaidTrafficSeries,
}
