const { calculateQueuePriorityScore, priorityToRiskLabel } = require('./queueScoring')

/**
 * Sort and rank queue items by composite priority.
 */
const prioritizeQueueItems = (items) => {
  const scored = items.map((item) => {
    const priorityScore =
      item.priorityScore ??
      calculateQueuePriorityScore({
        toxicityScore: item.toxicityScore ?? item.toxicity,
        spamProbability: item.spamProbability ?? item.spamScore,
        riskScore: item.riskScore ?? (item.risk === 'critical' ? 90 : item.risk === 'high' ? 70 : 40),
        reportCount: item.reportCount || 1,
        ageMinutes: item.ageMinutes || getAgeMinutes(item.createdAt || item.timestamp),
        isEscalated: item.isEscalated || item.status === 'escalated',
        threatLinked: item.threatLinked,
      })

    return {
      ...item,
      priorityScore,
      risk: item.risk || priorityToRiskLabel(priorityScore),
    }
  })

  return scored.sort((a, b) => b.priorityScore - a.priorityScore)
}

const getAgeMinutes = (date) => {
  if (!date) return 0
  const ts = typeof date === 'number' ? date : new Date(date).getTime()
  return Math.floor((Date.now() - ts) / 60000)
}

module.exports = { prioritizeQueueItems, getAgeMinutes }
