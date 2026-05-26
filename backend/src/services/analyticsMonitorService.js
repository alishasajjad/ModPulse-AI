const {
  fetchLogs,
  computeCoreMetrics,
} = require('./analyticsAggregationService')
const { emitLiveMetrics, emitDashboardRefresh } = require('./analyticsRealtimeService')

let monitorInterval = null

const startAnalyticsMonitor = (intervalMs = 55000) => {
  if (monitorInterval) return

  monitorInterval = setInterval(async () => {
    try {
      const logs = await fetchLogs('all', '24h')
      const metrics = computeCoreMetrics(logs, [], [])

      emitLiveMetrics({
        logsAnalyzed: logs.length,
        avgToxicity: metrics.avgToxicity,
        activeThreats: metrics.activeThreats,
      })

      emitDashboardRefresh({ reason: 'scheduled_sync', metrics })
    } catch (err) {
      console.warn('[AnalyticsMonitor]', err.message)
    }
  }, intervalMs)
}

const stopAnalyticsMonitor = () => {
  if (monitorInterval) {
    clearInterval(monitorInterval)
    monitorInterval = null
  }
}

module.exports = { startAnalyticsMonitor, stopAnalyticsMonitor }
