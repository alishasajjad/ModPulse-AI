const ModerationLog = require('../models/ModerationLog')
const CommunityStats = require('../models/CommunityStats')
const CommunityInsights = require('../models/CommunityInsights')
const { aggregateSentiment, generateEmotionalSummary } = require('./sentimentAggregationService')
const {
  getRangeMs,
  splitLogsByPeriod,
  calculateTrend,
  buildTimeline,
} = require('./trendCalculationService')
const {
  analyzeToxicity,
  countHighRiskUsers,
  buildActivityHeatmap,
} = require('./toxicityAnalyticsService')
const {
  buildEngagementQuality,
  buildHealthAndStability,
  generateStabilityInsights,
  generateRecommendations,
} = require('./healthScoreService')
const { classifyCommunityMood } = require('../utils/moodClassifier')
const { getBehaviorBySubreddit, formatForApi } = require('./userBehaviorService')
const { SUBREDDITS } = require('./communitySeedService')
const cache = require('../utils/memoryCache')

const LOG_LIMIT = 300
const LOG_FIELDS =
  'toxicityScore spamProbability aggressionLevel sentiment riskScore recommendedAction subreddit createdAt commentText username'

const fetchLogsInRange = async (subreddit, range) => {
  const since = new Date(Date.now() - getRangeMs(range))
  const query = { createdAt: { $gte: since } }
  if (subreddit && subreddit !== 'all') {
    query.subreddit = subreddit
  }
  return ModerationLog.find(query)
    .select(LOG_FIELDS)
    .sort({ createdAt: -1 })
    .limit(LOG_LIMIT)
    .lean()
}

const buildSubredditComparison = async (range) => {
  const since = new Date(Date.now() - getRangeMs(range))
  const stats = await CommunityStats.find({ periodStart: { $gte: since } }).lean()

  const bySub = {}
  stats.forEach((s) => {
    if (!bySub[s.subreddit]) {
      bySub[s.subreddit] = { health: [], toxicity: [] }
    }
    bySub[s.subreddit].health.push(s.healthScore)
    bySub[s.subreddit].toxicity.push(s.avgToxicity)
  })

  return Object.entries(bySub).map(([name, v]) => ({
    subreddit: name,
    healthScore: round(v.health.reduce((a, b) => a + b, 0) / v.health.length),
    avgToxicity: round(v.toxicity.reduce((a, b) => a + b, 0) / v.toxicity.length),
  }))
}

/**
 * Full community insights payload for dashboard.
 */
const getCommunityInsights = async ({ subreddit = 'all', range = '7d' } = {}) => {
  return cache.wrap(`community:insights:${subreddit}:${range}`, 60_000, async () => {
  const logs = await fetchLogsInRange(subreddit, range)
  const { current, previous } = splitLogsByPeriod(logs, range)

  const sentiment = aggregateSentiment(logs)
  const toxicity = analyzeToxicity(logs)
  const toxicityTrend = calculateTrend(
    toxicity.avgToxicity,
    analyzeToxicity(previous).avgToxicity || toxicity.avgToxicity * 0.9,
  )

  const sentimentTimeline = buildTimeline(logs, range, 'toxicityScore').map((b) => ({
    time: b.label,
    positive: Math.round(b.positive * 100),
    toxic: Math.round(b.toxic * 100),
    neutral: Math.round((1 - b.positive - b.toxic) * 100),
    engagement: b.engagement,
  }))

  const toxicityTimeline = buildTimeline(logs, range, 'toxicityScore').map((b) => ({
    time: b.label,
    toxicity: Math.round(b.toxic * 100),
    spam: Math.round(b.spam * 100),
    value: Math.round(b.value * 100),
  }))

  const engagementTimeline = buildTimeline(logs, range).map((b) => ({
    time: b.label,
    healthy: Math.round((1 - b.toxic) * 80 + 10),
    toxic: Math.round(b.toxic * 100),
    actions: b.engagement,
  }))

  const engagementQuality = buildEngagementQuality(logs, sentiment)
  const { healthScore, stabilityScore } = buildHealthAndStability(
    toxicity,
    sentiment,
    engagementQuality,
    toxicityTimeline,
    toxicityTrend,
  )

  const behaviorRecords = await getBehaviorBySubreddit(subreddit)
  const highRiskUsersCount = countHighRiskUsers(behaviorRecords, logs)

  const activityLevel = Math.min(1, logs.length / 200)
  const moodResult = classifyCommunityMood({
    avgToxicity: toxicity.avgToxicity,
    avgSpam: toxicity.avgSpam,
    avgAggression: toxicity.avgAggression,
    avgRisk: toxicity.avgRisk,
    activityLevel,
    heatedDiscussionCount: toxicity.heatedDiscussionCount,
    criticalAlertCount: logs.filter((l) => l.riskScore >= 85).length,
  })

  const aiSummary = generateEmotionalSummary({
    sentiment,
    avgToxicity: toxicity.avgToxicity,
    avgSpam: toxicity.avgSpam,
    avgAggression: toxicity.avgAggression,
    heatedCount: toxicity.heatedDiscussionCount,
    mood: moodResult.mood,
    healthScore,
  })

  const stabilityInsights = generateStabilityInsights({
    healthScore,
    stabilityScore,
    trend: toxicityTrend,
    toxicity,
    mood: moodResult.mood,
  })

  const recommendations = generateRecommendations(
    engagementQuality,
    toxicity,
    moodResult.mood,
  )

  const subredditComparison = await buildSubredditComparison(range)
  const activityHeatmap = buildActivityHeatmap(logs)

  const moodBreakdown = {
    positive: Math.round(sentiment.positiveRatio * 100),
    neutral: Math.round(sentiment.neutralRatio * 100),
    toxic: Math.round(sentiment.negativeRatio * 100),
  }

  const payload = {
    subreddit,
    range,
    overallSentimentScore: sentiment.overallSentimentScore,
    sentimentLabel: sentiment.sentimentLabel,
    toxicityTrend,
    engagementQuality,
    heatedDiscussionCount: toxicity.heatedDiscussionCount,
    spamActivityPercent: toxicity.spamActivityPercent,
    highRiskUsersCount,
    communityHealthScore: healthScore,
    stabilityScore,
    currentMood: moodResult.mood,
    moodSeverity: moodResult.severity,
    moodConfidence: moodResult.confidence,
    aiSummary,
    stabilityInsights,
    recommendations,
    features: {
      communityMoodDetection: { mood: moodResult.mood, breakdown: moodBreakdown },
      realTimeSentimentTracking: { timeline: sentimentTimeline, score: sentiment.overallSentimentScore },
      communityHealthScore: healthScore,
      engagementQualityAnalysis: engagementQuality,
      heatedDiscussionMonitoring: {
        count: toxicity.heatedDiscussionCount,
        threshold: 0.55,
        recent: logs
          .filter((l) => l.toxicityScore >= 0.55)
          .slice(-5)
          .map((l) => ({
            subreddit: l.subreddit,
            toxicityScore: l.toxicityScore,
            action: l.recommendedAction,
            createdAt: l.createdAt,
          })),
      },
      trendAndToxicityAnalytics: { trend: toxicityTrend, timeline: toxicityTimeline },
      userBehaviorIntelligence: {
        summary: formatForApi(behaviorRecords.slice(0, 10)),
        highRiskCount: highRiskUsersCount,
      },
      communityStabilityInsights: { score: stabilityScore, insights: stabilityInsights },
    },
    charts: {
      sentimentTimeline,
      toxicityTimeline,
      engagementTimeline,
      moodBreakdown,
      subredditComparison,
      activityHeatmap,
    },
    metadata: {
      logsAnalyzed: logs.length,
      subredditsTracked: subreddit === 'all' ? SUBREDDITS : [subreddit],
      generatedAt: new Date().toISOString(),
    },
  }

  return payload
  })
}

/**
 * Current community mood endpoint payload.
 */
const getCommunityMood = async ({ subreddit = 'all', range = '24h' } = {}) =>
  cache.wrap(`community:mood:${subreddit}:${range}`, 45_000, async () => {
  const logs = await fetchLogsInRange(subreddit, range)
  const toxicity = analyzeToxicity(logs)
  const sentiment = aggregateSentiment(logs)
  const activityLevel = Math.min(1, logs.length / 50)

  const moodResult = classifyCommunityMood({
    avgToxicity: toxicity.avgToxicity,
    avgSpam: toxicity.avgSpam,
    avgAggression: toxicity.avgAggression,
    avgRisk: toxicity.avgRisk,
    activityLevel,
    heatedDiscussionCount: toxicity.heatedDiscussionCount,
    criticalAlertCount: logs.filter((l) => l.riskScore >= 85).length,
  })

  const indicators = {
    avgToxicity: toxicity.avgToxicity,
    avgSpam: toxicity.avgSpam,
    avgAggression: toxicity.avgAggression,
    avgRiskScore: toxicity.avgRisk,
    activityLevel: round(activityLevel),
    heatedDiscussions: toxicity.heatedDiscussionCount,
    sentimentScore: sentiment.overallSentimentScore,
    moderationEvents: logs.length,
  }

  const moodDescriptions = {
    Calm: 'Community discourse is respectful with low toxicity and minimal heated threads.',
    Active: 'High engagement with generally positive sentiment and manageable moderation load.',
    Heated: 'Elevated debate activity with rising toxicity — increased monitoring recommended.',
    Toxic: 'Significant toxic content detected — proactive moderation actions advised.',
    Critical: 'Emergency-level toxicity or spam surge — immediate moderator intervention required.',
  }

  return {
    subreddit,
    range,
    mood: moodResult.mood,
    severity: moodResult.severity,
    confidence: moodResult.confidence,
    description: moodDescriptions[moodResult.mood],
    indicators,
    sentimentBreakdown: {
      positive: Math.round(sentiment.positiveRatio * 100),
      neutral: Math.round(sentiment.neutralRatio * 100),
      negative: Math.round(sentiment.negativeRatio * 100),
    },
    generatedAt: new Date().toISOString(),
  }
  })

const round = (n) => Math.round(n * 1000) / 1000

module.exports = {
  getCommunityInsights,
  getCommunityMood,
}
