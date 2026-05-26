const {
  calculateCommunityHealthScore,
  calculateStabilityScore,
  calculateEngagementQualityScore,
} = require('../utils/communityScores')
const { calculateVolatility } = require('./trendCalculationService')

const buildEngagementQuality = (logs, sentiment) => {
  const total = Math.max(1, logs.length)
  const safeCount = logs.filter((l) => l.recommendedAction === 'Safe' || l.recommendedAction === 'Ignore').length
  const toxicCount = logs.filter((l) => l.sentiment === 'negative' || l.toxicityScore >= 0.5).length

  const healthyRatio = safeCount / total
  const toxicRatio = toxicCount / total
  const constructiveRatio = sentiment.positiveRatio

  const score = calculateEngagementQualityScore({
    healthyEngagementRatio: healthyRatio,
    constructiveRatio,
    toxicEngagementRatio: toxicRatio,
    participationIndex: Math.min(100, total * 2),
  })

  return {
    score,
    healthyRatio: round(healthyRatio),
    toxicRatio: round(toxicRatio),
    constructiveRatio: round(constructiveRatio),
  }
}

const buildHealthAndStability = (toxicity, sentiment, engagement, toxicityTimeline, trend) => {
  const healthScore = calculateCommunityHealthScore({
    avgToxicity: toxicity.avgToxicity,
    avgSpam: toxicity.avgSpam,
    avgRisk: toxicity.avgRisk,
    positiveRatio: sentiment.positiveRatio,
    heatedDiscussionRatio: toxicity.heatedDiscussionRatio,
  })

  const toxicityVolatility = calculateVolatility(
    toxicityTimeline.map((t) => (t.toxicity ?? t.toxic ?? t.value ?? 0) / 100),
  )
  const trendDirection = trend.direction === 'up' ? 1 : trend.direction === 'down' ? -1 : 0

  const stabilityScore = calculateStabilityScore({
    toxicityVolatility: toxicityVolatility * 100,
    activityVolatility: 12,
    trendDirection,
  })

  return { healthScore, stabilityScore, toxicityVolatility }
}

const generateStabilityInsights = ({ healthScore, stabilityScore, trend, toxicity, mood }) => {
  const insights = []

  if (stabilityScore >= 80) {
    insights.push('Community stability is strong with consistent low-toxicity patterns.')
  } else if (stabilityScore < 60) {
    insights.push('Volatility detected — recommend increased monitoring during peak hours.')
  }

  if (trend.direction === 'down' && trend.changePercent < -10) {
    insights.push(`Toxicity trending down ${Math.abs(trend.changePercent)}% — moderation efforts showing impact.`)
  } else if (trend.direction === 'up') {
    insights.push(`Toxicity up ${trend.changePercent}% — consider proactive thread locks and auto-mod rules.`)
  }

  if (toxicity.spamActivityPercent > 30) {
    insights.push('Elevated spam activity — enable batch spam network removal.')
  }

  if (mood === 'Critical' || mood === 'Toxic') {
    insights.push('Emergency moderation posture recommended for the next 24–48 hours.')
  }

  if (healthScore >= 85) {
    insights.push('Community health exceeds platform benchmarks — maintain current mod policies.')
  }

  return insights
}

const generateRecommendations = (engagement, toxicity, mood) => {
  const recs = []
  if (engagement.toxicRatio > 0.25) recs.push('Highlight constructive comments in heated threads')
  if (toxicity.heatedDiscussionCount > 5) recs.push('Pre-emptively lock high-velocity controversial threads')
  if (toxicity.spamActivityPercent > 20) recs.push('Deploy auto-remove for known spam templates')
  if (mood === 'Calm') recs.push('Opportunity for community events — sentiment favorable')
  if (!recs.length) recs.push('Continue standard monitoring — metrics within normal range')
  return recs
}

const round = (n) => Math.round(n * 1000) / 1000

module.exports = {
  buildEngagementQuality,
  buildHealthAndStability,
  generateStabilityInsights,
  generateRecommendations,
}
