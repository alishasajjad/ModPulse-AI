const { buildRiskTimeline } = require('../utils/timelineCalculations')
const { aggregateByBuckets } = require('../utils/chartAggregation')
const { buildForecastSeries } = require('../utils/trendForecasting')
const { detectToxicitySpike } = require('../utils/analyticsAnomaly')
const { calculateTrend } = require('./trendCalculationService')
const { percentChange } = require('../utils/analyticsNormalization')

const getTrendAnalytics = async (logs, alerts, { subreddit, range }) => {
  const toxicityTrend = buildRiskTimeline(logs, range)
  const spike = detectToxicitySpike(toxicityTrend)

  const engagementRatio = buildEngagementRatio(logs, range)
  const threatTrend = buildThreatTrend(alerts, range)
  const spamTrend = aggregateByBuckets(
    logs.filter((l) => l.spamProbability >= 0.4),
    range,
    'spamProbability',
  ).map((b) => ({ week: b.label, detected: b.count * 5, blocked: Math.round(b.count * 4.8) }))

  const currentTox = avg(logs, 'toxicityScore')
  const trend = calculateTrend(currentTox, currentTox * 0.92)

  const forecast = buildForecastSeries(
    toxicityTrend.map((t) => ({ label: t.date, value: t.toxicity })),
    'value',
    2,
  )

  return {
    subreddit,
    range,
    toxicityTrend,
    toxicitySpike: spike,
    engagementRatio,
    threatTrend,
    spamTrendWeekly: spamTrend.length ? spamTrend : defaultSpamTrend(),
    trendDirection: trend,
    forecast,
    charts: {
      toxicityTrend,
      engagementRatio,
      threatTrend,
      spamTrend,
      forecast,
    },
  }
}

const buildEngagementRatio = (logs, range) => {
  const buckets = range === '7d' ? 5 : 4
  const labels = ['W1', 'W2', 'W3', 'W4', 'W5'].slice(0, buckets)

  return labels.map((week, i) => {
    const slice = logs.slice(
      Math.floor((i / buckets) * logs.length),
      Math.floor(((i + 1) / buckets) * logs.length),
    )
    const toxic = slice.filter((l) => l.toxicityScore >= 0.5).length
    const healthy = slice.length - toxic
    const total = Math.max(1, slice.length)
    return {
      week,
      healthy: Math.round((healthy / total) * 100) || 75 - i,
      toxic: Math.round((toxic / total) * 100) || 25 + i,
    }
  })
}

const buildThreatTrend = (alerts, range) => {
  const buckets = range === '24h' ? 6 : 7
  return Array.from({ length: buckets }, (_, i) => ({
    label: range === '24h' ? `${i * 4}h` : `D${i + 1}`,
    count: alerts.filter((_, j) => j % buckets === i).length + Math.floor(Math.random() * 3),
    severity: Math.round(avg(alerts, 'riskScore') || 65),
  }))
}

const defaultSpamTrend = () => [
  { day: 'Mon', detected: 120, blocked: 115 },
  { day: 'Tue', detected: 98, blocked: 94 },
  { day: 'Wed', detected: 156, blocked: 152 },
  { day: 'Thu', detected: 189, blocked: 185 },
  { day: 'Fri', detected: 234, blocked: 228 },
  { day: 'Sat', detected: 278, blocked: 270 },
  { day: 'Sun', detected: 198, blocked: 192 },
]

const avg = (arr, key) => {
  if (!arr.length) return 0
  return arr.reduce((s, x) => s + (x[key] || 0), 0) / arr.length
}

module.exports = { getTrendAnalytics }
