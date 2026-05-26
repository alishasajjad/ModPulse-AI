/**
 * Priority score (0–100) for moderation queue items.
 */
const calculateQueuePriorityScore = ({
  toxicityScore = 0,
  spamProbability = 0,
  riskScore = 0,
  reportCount = 1,
  ageMinutes = 0,
  isEscalated = false,
  threatLinked = false,
}) => {
  const toxicityWeight = toxicityScore * 30
  const spamWeight = spamProbability * 20
  const riskWeight = (riskScore / 100) * 25
  const reportWeight = Math.min(15, reportCount * 3)
  const urgencyWeight = ageMinutes > 60 ? 5 : ageMinutes < 10 ? 8 : 3
  const escalationBonus = isEscalated ? 12 : 0
  const threatBonus = threatLinked ? 10 : 0

  const raw =
    toxicityWeight +
    spamWeight +
    riskWeight +
    reportWeight +
    urgencyWeight +
    escalationBonus +
    threatBonus

  return Math.min(100, Math.round(raw * 10) / 10)
}

const priorityToRiskLabel = (score) => {
  if (score >= 85) return 'critical'
  if (score >= 65) return 'high'
  if (score >= 40) return 'medium'
  return 'low'
}

module.exports = { calculateQueuePriorityScore, priorityToRiskLabel }
