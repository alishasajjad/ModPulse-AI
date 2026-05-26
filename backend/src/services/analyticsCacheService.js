const AnalyticsSnapshot = require('../models/AnalyticsSnapshot')
const cache = require('../utils/memoryCache')
const { newId } = require('../utils/ids')

const CACHE_TTL = 90_000

const cacheKey = (subreddit, range) => `analytics:dashboard:${subreddit}:${range}`

const getCachedDashboard = async (subreddit, range) => {
  const mem = cache.get(cacheKey(subreddit, range))
  if (mem) return mem

  const snap = await AnalyticsSnapshot.findOne({ subreddit, range })
    .sort({ createdAt: -1 })
    .select('metrics charts summary metadata comparativeInsights realTime subreddit range')
    .lean()

  if (!snap) return null

  const payload = {
    subreddit: snap.subreddit,
    range: snap.range,
    metrics: snap.metrics,
    analyticsMetrics: snap.metrics,
    comparativeInsights: snap.comparativeInsights,
    charts: snap.charts,
    aiSummary: snap.summary,
    realTime: snap.realTime,
    metadata: snap.metadata,
    cached: true,
  }
  cache.set(cacheKey(subreddit, range), payload, CACHE_TTL)
  return payload
}

const saveDashboardSnapshot = async (payload) => {
  const { subreddit, range } = payload
  await AnalyticsSnapshot.findOneAndUpdate(
    { subreddit, range },
    {
      snapshotId: newId('SNAP'),
      subreddit,
      range,
      metrics: payload.metrics,
      charts: payload.charts,
      summary: payload.aiSummary,
      comparativeInsights: payload.comparativeInsights,
      realTime: payload.realTime,
      metadata: payload.metadata,
    },
    { upsert: true, returnDocument: 'after' },
  )
  cache.set(cacheKey(subreddit, range), { ...payload, cached: false }, CACHE_TTL)
}

const invalidateDashboard = (subreddit, range) => {
  cache.del(`analytics:dashboard:${subreddit || ''}`)
  if (subreddit && range) cache.del(cacheKey(subreddit, range))
}

module.exports = {
  getCachedDashboard,
  saveDashboardSnapshot,
  invalidateDashboard,
  CACHE_TTL,
}
