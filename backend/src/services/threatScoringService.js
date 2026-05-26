const { calculateThreatSeverityScore, scoreToSeverity } = require('../utils/threatSeverity')
const { getModeratorRecommendation } = require('../utils/threatRecommendations')

const scoreLogBatch = (logs) => {
  if (!logs.length) {
    return { score: 0, severity: 'Low', level: 'low' }
  }

  const avgToxicity = avg(logs, 'toxicityScore')
  const avgSpam = avg(logs, 'spamProbability')
  const avgAggression = avg(logs, 'aggressionLevel')
  const velocity = Math.min(1, logs.length / 100)
  const highRiskRatio = logs.filter((l) => l.riskScore >= 70).length / logs.length

  return calculateThreatSeverityScore({
    toxicity: avgToxicity,
    spam: avgSpam,
    aggression: avgAggression,
    velocity,
    coordination: highRiskRatio,
    accountAnomaly: highRiskRatio * 0.5,
  })
}

const buildThreatRadar = (signals) => [
  { subject: 'Spam Activity', value: round(signals.spam * 100), fullMark: 100 },
  { subject: 'Toxicity Escalation', value: round(signals.toxicity * 100), fullMark: 100 },
  { subject: 'Raid Probability', value: round(signals.raid * 100), fullMark: 100 },
  { subject: 'Instability', value: round(signals.instability * 100), fullMark: 100 },
  { subject: 'Suspicious Traffic', value: round(signals.suspicious * 100), fullMark: 100 },
  { subject: 'Abuse Patterns', value: round(signals.abuse * 100), fullMark: 100 },
]

const getRecommendationsForThreat = (context) =>
  getModeratorRecommendation(context)

const avg = (arr, key) => {
  if (!arr.length) return 0
  return arr.reduce((s, x) => s + (x[key] || 0), 0) / arr.length
}

const round = (n) => Math.round(n)

module.exports = {
  scoreLogBatch,
  buildThreatRadar,
  getRecommendationsForThreat,
  scoreToSeverity,
}
