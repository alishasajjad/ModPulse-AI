const {
  fetchLogs,
  fetchActions,
  fetchThreatAlerts,
  computeCoreMetrics,
  buildComparativeInsights,
} = require('./analyticsAggregationService')
const { getHeatmaps } = require('./analyticsHeatmapService')
const { getTrendAnalytics } = require('./analyticsTrendService')
const { getModeratorAnalytics } = require('./analyticsModeratorService')
const { getCommunityGrowthAnalytics } = require('./analyticsGrowthService')
const { getActivityAnalytics } = require('./analyticsActivityService')
const { generateAIInsights } = require('./analyticsInsightsService')
const { getPerformanceAnalytics } = require('./analyticsPerformanceService')
const { emitDashboardRefresh } = require('./analyticsRealtimeService')
const {
  getCachedDashboard,
  saveDashboardSnapshot,
} = require('./analyticsCacheService')
const cache = require('../utils/memoryCache')

const buildMetricsArray = (core) => [
  { id: 'actions', label: 'Total Moderation Actions', value: core.totalModerationActions, change: 14.2, trend: 'up', status: 'active', accent: 'reddit' },
  { id: 'accuracy', label: 'AI Accuracy Trend', value: core.aiAccuracy, suffix: '%', change: 1.8, trend: 'up', status: 'optimal', accent: 'info' },
  { id: 'toxicity', label: 'Toxicity Reduction Rate', value: core.toxicityReductionRate, suffix: '%', change: 8.4, trend: 'up', status: 'healthy', accent: 'success' },
  { id: 'spam', label: 'Spam Prevention Rate', value: core.spamPreventionRate, suffix: '%', change: 0.6, trend: 'up', status: 'optimal', accent: 'success' },
  { id: 'growth', label: 'Community Growth Score', value: core.communityGrowthScore, suffix: '/100', change: 5.2, trend: 'up', status: 'positive', accent: 'info' },
  { id: 'engagement', label: 'Engagement Quality Index', value: core.engagementQualityIndex, suffix: '%', change: 3.1, trend: 'up', status: 'active', accent: 'reddit' },
  { id: 'efficiency', label: 'Moderator Efficiency Score', value: core.moderatorEfficiencyScore, suffix: '%', change: 4.5, trend: 'up', status: 'optimal', accent: 'success' },
  { id: 'uptime', label: 'System Performance Uptime', value: core.systemUptime, suffix: '%', change: 0.02, trend: 'up', status: 'stable', accent: 'info' },
]

const buildDashboardPayload = async (subreddit, range, logs, actions, alerts, core) => {
  const [heatmaps, trends, moderators, growth, activity, performance, insights] =
    await Promise.all([
      getHeatmaps(logs, { subreddit, range }),
      getTrendAnalytics(logs, alerts, { subreddit, range }),
      getModeratorAnalytics(actions, logs),
      getCommunityGrowthAnalytics(subreddit),
      getActivityAnalytics(logs, { subreddit, range }),
      Promise.resolve(getPerformanceAnalytics(core, logs)),
      generateAIInsights({
        metrics: core,
        trends: {},
        activity: {},
        subreddit,
        range,
      }),
    ])

  return {
    subreddit,
    range,
    metrics: buildMetricsArray(core),
    analyticsMetrics: buildMetricsArray(core),
    comparativeInsights: buildComparativeInsights(core),
    ...moderators,
    ...growth,
    ...trends.charts,
    ...heatmaps.charts,
    ...activity.charts,
    ...performance.charts,
    aiSummary: insights.aiSummary,
    charts: {
      dailyModeration: moderators.dailyModeration,
      decisionBreakdown: moderators.decisionBreakdown,
      toxicityTrend: trends.toxicityTrend,
      peakActivity: activity.peakActivity,
      communityGrowth: growth.communityGrowth,
      engagementRatio: trends.engagementRatio,
      moderatorPerformance: moderators.moderatorPerformance,
      workloadHeatmap: heatmaps.workloadHeatmap,
      comparativeRadar: performance.comparativeRadar,
      aiPerformance: performance.aiPerformance,
    },
    realTime: activity.realTimeMetrics,
    metadata: {
      logsAnalyzed: logs.length,
      generatedAt: new Date().toISOString(),
    },
  }
}

const getContext = async (subreddit, range) => {
  const [logs, actions, alerts] = await Promise.all([
    fetchLogs(subreddit, range),
    fetchActions(subreddit, range),
    fetchThreatAlerts(subreddit, range),
  ])
  const core = computeCoreMetrics(logs, actions, alerts)
  return { logs, actions, alerts, core }
}

const getDashboard = async ({ subreddit = 'all', range = '7d', force = false } = {}) => {
  if (!force) {
    const cached = await getCachedDashboard(subreddit, range)
    if (cached) return cached
  }

  const { logs, actions, alerts, core } = await getContext(subreddit, range)
  const payload = await buildDashboardPayload(subreddit, range, logs, actions, alerts, core)

  await saveDashboardSnapshot(payload)
  emitDashboardRefresh({ subreddit, range, metricsCount: payload.metrics.length, delta: true })

  return payload
}

const refreshDashboardSnapshot = async ({ subreddit = 'all', range = '7d' } = {}) => {
  cache.del(`analytics:dashboard:${subreddit}:${range}`)
  return getDashboard({ subreddit, range, force: true })
}

const getHeatmapsEndpoint = async (opts) => {
  const { logs } = await getContext(opts.subreddit, opts.range)
  return getHeatmaps(logs, opts)
}

const getTrends = async (opts) =>
  cache.wrap(`analytics:trends:${opts.subreddit}:${opts.range}`, 60_000, async () => {
    const { logs, alerts } = await getContext(opts.subreddit, opts.range)
    return getTrendAnalytics(logs, alerts, opts)
  })

const getModerators = async (opts) => {
  const { logs, actions } = await getContext(opts.subreddit, opts.range)
  return getModeratorAnalytics(actions, logs)
}

const getCommunityGrowth = async (opts) => getCommunityGrowthAnalytics(opts.subreddit)

const getActivity = async (opts) => {
  const { logs } = await getContext(opts.subreddit, opts.range)
  return getActivityAnalytics(logs, opts)
}

const getAIInsights = async (opts) => {
  const ctx = await getContext(opts.subreddit, opts.range)
  return generateAIInsights({
    metrics: ctx.core,
    trends: {},
    activity: {},
    subreddit: opts.subreddit,
    range: opts.range,
  })
}

const getPerformance = async (opts) => {
  const { logs, core } = await getContext(opts.subreddit, opts.range)
  return getPerformanceAnalytics(core, logs)
}

/** Lightweight summary for other pages — avoids full dashboard build */
const getDashboardSummary = async ({ subreddit = 'all', range = '7d' } = {}) => {
  const cached = await getCachedDashboard(subreddit, range)
  if (cached) {
    return {
      metrics: cached.metrics,
      charts: {
        workloadHeatmap: cached.charts?.workloadHeatmap,
        engagementRatio: cached.charts?.engagementRatio,
        moderatorPerformance: cached.charts?.moderatorPerformance,
      },
      metadata: cached.metadata,
    }
  }
  const { logs, actions, alerts, core } = await getContext(subreddit, range)
  return {
    metrics: buildMetricsArray(core),
    charts: {},
    metadata: { logsAnalyzed: logs.length, actions: actions.length, alerts: alerts.length },
  }
}

module.exports = {
  getDashboard,
  getDashboardSummary,
  refreshDashboardSnapshot,
  getHeatmapsEndpoint,
  getTrends,
  getModerators,
  getCommunityGrowth,
  getActivity,
  getAIInsights,
  getPerformance,
}
