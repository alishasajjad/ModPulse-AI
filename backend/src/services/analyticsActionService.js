const AnalyticsSnapshot = require('../models/AnalyticsSnapshot')
const analyticsService = require('./analyticsService')
const analyticsCacheService = require('./analyticsCacheService')
const { createAuditLog } = require('./auditService')
const { emitDashboardRefresh, emitLiveMetrics } = require('./analyticsRealtimeService')

const createSnapshot = async ({ subreddit = 'all', range = '7d', moderatorId = 'mod_1' }) => {
  const dash = await analyticsService.getDashboard({ subreddit, range, force: true })

  const snapshot = await AnalyticsSnapshot.create({
    snapshotId: `ASNAP-${Date.now()}`,
    subreddit,
    range,
    metrics: dash.metrics,
    charts: dash.charts,
    comparativeInsights: dash.comparativeInsights,
    realTime: dash.realTime,
    summary: dash.aiSummary,
    metadata: {
      logsAnalyzed: dash.metadata?.logsAnalyzed,
      generatedAt: new Date(),
    },
  })

  await createAuditLog({
    entityType: 'analytics',
    entityId: snapshot.snapshotId,
    action: 'create_snapshot',
    actorId: moderatorId,
    subreddit: subreddit !== 'all' ? subreddit : undefined,
  })

  return snapshot
}

const refreshCache = async ({ subreddit = 'all', range = '7d' }) => {
  await analyticsCacheService.invalidateDashboard(subreddit, range)
  const dash = await analyticsService.getDashboard({ subreddit, range, force: true })

  emitDashboardRefresh({ subreddit, range })
  emitLiveMetrics(dash.realTime || {})

  await createAuditLog({
    entityType: 'analytics',
    entityId: `${subreddit}:${range}`,
    action: 'refresh_cache',
    subreddit: subreddit !== 'all' ? subreddit : undefined,
  })

  return dash
}

const exportReport = async ({ subreddit = 'all', range = '7d', format = 'csv' }) => {
  const dash = await analyticsService.getDashboard({ subreddit, range })

  if (format === 'pdf') {
    return {
      format: 'pdf',
      message: 'PDF export generated as structured JSON bundle (use CSV for tabular data)',
      data: {
        title: `ModPulse Analytics — ${subreddit} (${range})`,
        generatedAt: new Date().toISOString(),
        metrics: dash.metrics,
        summary: dash.aiSummary,
      },
      filename: `analytics-${subreddit}-${range}.json`,
    }
  }

  const metrics = dash.metrics || []
  const rows = [
    ['id', 'label', 'value', 'change', 'trend'],
    ...metrics.map((m) => [m.id, m.label, m.value, m.change ?? '', m.trend ?? '']),
  ]
  const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')

  await createAuditLog({
    entityType: 'analytics',
    entityId: `${subreddit}:${range}`,
    action: 'export_csv',
    subreddit: subreddit !== 'all' ? subreddit : undefined,
  })

  return { format: 'csv', content: csv, filename: `analytics-${subreddit}-${range}.csv` }
}

module.exports = { createSnapshot, refreshCache, exportReport }
