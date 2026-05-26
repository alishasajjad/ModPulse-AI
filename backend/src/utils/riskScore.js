/**
 * Computes composite risk score (0–100) from moderation signals.
 * Weighted blend of toxicity, spam, and aggression.
 */
const calculateRiskScore = ({
  toxicityScore = 0,
  spamProbability = 0,
  aggressionLevel = 0,
}) => {
  const toxicity = clamp(toxicityScore, 0, 1)
  const spam = clamp(spamProbability, 0, 1)
  const aggression = clamp(aggressionLevel, 0, 1)

  const weighted =
    toxicity * 0.45 + spam * 0.35 + aggression * 0.2

  return Math.round(weighted * 100 * 100) / 100
}

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

module.exports = { calculateRiskScore }
