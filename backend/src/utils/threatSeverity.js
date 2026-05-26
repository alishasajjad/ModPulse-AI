const SEVERITY_LEVELS = ['Low', 'Moderate', 'High', 'Severe', 'Critical']

/**
 * Maps numeric risk score (0–100) to threat severity label.
 */
const scoreToSeverity = (score) => {
  if (score >= 90) return 'Critical'
  if (score >= 75) return 'Severe'
  if (score >= 55) return 'High'
  if (score >= 35) return 'Moderate'
  return 'Low'
}

/**
 * Composite threat severity from multiple signals (0–1 normalized inputs).
 */
const calculateThreatSeverityScore = ({
  toxicity = 0,
  spam = 0,
  aggression = 0,
  velocity = 0,
  coordination = 0,
  accountAnomaly = 0,
}) => {
  const raw =
    toxicity * 28 +
    spam * 22 +
    aggression * 18 +
    velocity * 15 +
    coordination * 12 +
    accountAnomaly * 5

  const score = clamp(Math.round(raw * 10) / 10, 0, 100)
  return {
    score,
    severity: scoreToSeverity(score),
    level: scoreToSeverity(score).toLowerCase(),
  }
}

const clamp = (v, min, max) => Math.min(max, Math.max(min, v))

module.exports = {
  SEVERITY_LEVELS,
  scoreToSeverity,
  calculateThreatSeverityScore,
}
