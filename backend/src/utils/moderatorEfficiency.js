/**
 * Moderator efficiency score (0–100) from action metrics.
 */
const calculateEfficiencyScore = ({
  actionsCompleted = 0,
  avgResponseMinutes = 30,
  accuracyRate = 0.95,
  escalationRate = 0.1,
  backlogCleared = 0,
}) => {
  const volumeScore = Math.min(25, actionsCompleted * 0.5)
  const speedScore = Math.max(0, 25 - avgResponseMinutes * 0.4)
  const accuracyScore = accuracyRate * 30
  const escalationPenalty = escalationRate * 15
  const backlogScore = Math.min(20, backlogCleared * 0.3)

  const raw = volumeScore + speedScore + accuracyScore + backlogScore - escalationPenalty
  return Math.min(100, Math.max(0, Math.round(raw * 10) / 10))
}

const detectModeratorOverload = ({ pendingQueue = 0, activeModerators = 1, avgResponseMinutes = 0 }) => {
  const loadPerMod = pendingQueue / Math.max(1, activeModerators)
  const overloaded = loadPerMod > 25 || avgResponseMinutes > 45

  return {
    overloaded,
    loadPerModerator: Math.round(loadPerMod * 10) / 10,
    severity: loadPerMod > 40 ? 'critical' : loadPerMod > 25 ? 'high' : 'normal',
    suggestedStrategy: overloaded
      ? 'Enable auto-remove for high-confidence spam and batch-process low-risk queue items'
      : 'Standard queue processing — maintain current staffing',
  }
}

module.exports = { calculateEfficiencyScore, detectModeratorOverload }
