const AnalyticsSnapshot = require('../models/AnalyticsSnapshot')
const communityIntelligenceService = require('./communityIntelligenceService')
const { createAuditLog } = require('./auditService')
const { getIO } = require('../config/ioRegistry')

const emitCommunityUpdate = (payload) => {
  const io = getIO()
  if (!io) return
  io.to('analytics-dashboard').emit('community:updated', {
    ...payload,
    timestamp: new Date().toISOString(),
  })
}

const cache = require('../utils/memoryCache')

const refreshSentiment = async ({ subreddit = 'all', range = '7d', moderatorId = 'mod_1' }) => {
  cache.del(`community:insights:${subreddit}:${range}`)
  const data = await communityIntelligenceService.getCommunityInsights({ subreddit, range })

  await createAuditLog({
    entityType: 'community',
    entityId: subreddit,
    action: 'refresh_sentiment',
    actorId: moderatorId,
    subreddit: subreddit !== 'all' ? subreddit : undefined,
  })

  emitCommunityUpdate({ subreddit, range, type: 'sentiment_refresh' })
  return data
}

const saveSnapshot = async ({ subreddit = 'all', range = '7d', label }) => {
  const insights = await communityIntelligenceService.getCommunityInsights({ subreddit, range })
  const snapshot = await AnalyticsSnapshot.create({
    snapshotId: `CSNAP-${Date.now()}`,
    subreddit,
    range,
    metrics: insights.metrics,
    charts: insights.charts,
    summary: insights.aiSummary || label || 'Community intelligence snapshot',
    metadata: { type: 'community', generatedAt: new Date() },
  })

  await createAuditLog({
    entityType: 'community',
    entityId: snapshot.snapshotId,
    action: 'save_snapshot',
    subreddit: subreddit !== 'all' ? subreddit : undefined,
  })

  return snapshot
}

const compareCommunities = async ({ subreddits = [], range = '7d' }) => {
  const list = subreddits.length ? subreddits : ['r/gaming', 'r/technology', 'r/news']
  const comparisons = await Promise.all(
    list.map(async (sub) => {
      const data = await communityIntelligenceService.getCommunityInsights({ subreddit: sub, range })
      return {
        subreddit: sub,
        mood: data.mood,
        stabilityScore: data.stabilityInsights?.score,
        sentimentScore: data.metrics?.find((m) => m.id === 'sentiment')?.value,
        metrics: data.metrics,
      }
    }),
  )

  return { range, comparisons, comparedAt: new Date().toISOString() }
}

const exportReport = async ({ subreddit = 'all', range = '7d', format = 'json' }) => {
  const insights = await communityIntelligenceService.getCommunityInsights({ subreddit, range })
  const mood = await communityIntelligenceService.getCommunityMood({ subreddit, range: '24h' })

  const report = {
    generatedAt: new Date().toISOString(),
    subreddit,
    range,
    insights,
    mood,
  }

  if (format === 'csv') {
    const rows = [
      ['metric', 'value'],
      ...(insights.metrics || []).map((m) => [m.label || m.id, m.value]),
    ]
    const csv = rows.map((r) => r.join(',')).join('\n')
    return { format: 'csv', content: csv, filename: `community-${subreddit}-${range}.csv` }
  }

  return { format: 'json', data: report, filename: `community-${subreddit}-${range}.json` }
}

const triggerRecalculation = async ({ subreddit = 'all', range = '7d' }) => {
  const result = await refreshSentiment({ subreddit, range })
  emitCommunityUpdate({ subreddit, type: 'recalculation_complete' })
  return { jobId: `JOB-${Date.now()}`, status: 'completed', result }
}

module.exports = {
  refreshSentiment,
  saveSnapshot,
  compareCommunities,
  exportReport,
  triggerRecalculation,
}
