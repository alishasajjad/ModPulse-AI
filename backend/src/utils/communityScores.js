/**
 * Community Health Score (0–100)
 * Higher = healthier community based on low toxicity, spam, and risk.
 */
const calculateCommunityHealthScore = ({
  avgToxicity = 0,
  avgSpam = 0,
  avgRisk = 0,
  positiveRatio = 0,
  heatedDiscussionRatio = 0,
}) => {
  const toxicityPenalty = avgToxicity * 35
  const spamPenalty = avgSpam * 25
  const riskPenalty = (avgRisk / 100) * 25
  const heatedPenalty = heatedDiscussionRatio * 15
  const positiveBonus = positiveRatio * 20

  const raw = 100 - toxicityPenalty - spamPenalty - riskPenalty - heatedPenalty + positiveBonus
  return clamp(Math.round(raw * 10) / 10, 0, 100)
}

/**
 * Stability Score (0–100) — consistency & low volatility.
 */
const calculateStabilityScore = ({
  toxicityVolatility = 0,
  activityVolatility = 0,
  trendDirection = 0, // negative = improving
}) => {
  const volPenalty = (toxicityVolatility + activityVolatility) * 0.5
  const trendBonus = trendDirection < 0 ? 5 : trendDirection > 0 ? -5 : 0
  const raw = 85 - volPenalty + trendBonus
  return clamp(Math.round(raw * 10) / 10, 0, 100)
}

/**
 * Engagement Quality Score (0–100)
 */
const calculateEngagementQualityScore = ({
  healthyEngagementRatio = 0,
  constructiveRatio = 0,
  toxicEngagementRatio = 0,
  participationIndex = 50,
}) => {
  const raw =
    healthyEngagementRatio * 40 +
    constructiveRatio * 30 +
    (1 - toxicEngagementRatio) * 20 +
    (participationIndex / 100) * 10

  return clamp(Math.round(raw * 10) / 10, 0, 100)
}

const clamp = (v, min, max) => Math.min(max, Math.max(min, v))

module.exports = {
  calculateCommunityHealthScore,
  calculateStabilityScore,
  calculateEngagementQualityScore,
}
