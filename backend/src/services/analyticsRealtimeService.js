const { getIO } = require('../config/ioRegistry')

const THROTTLE_MS = 2000
const lastEmit = new Map()

const shouldEmit = (key) => {
  const now = Date.now()
  const prev = lastEmit.get(key) || 0
  if (now - prev < THROTTLE_MS) return false
  lastEmit.set(key, now)
  return true
}

const initAnalyticsSocketHandlers = (socket) => {
  socket.on('analytics:subscribe', (payload = {}) => {
    socket.join('analytics-dashboard')
    if (payload.subreddit && payload.subreddit !== 'all') {
      socket.join(`analytics:${payload.subreddit}`)
    }
    socket.emit('analytics:subscribed', { timestamp: new Date().toISOString() })
  })
}

const emitAnalyticsUpdate = (data) => {
  const io = getIO()
  if (!io || !shouldEmit(`update:${data?.subreddit || 'all'}`)) return
  io.to('analytics-dashboard').emit('analytics:update', {
    event: data.event,
    subreddit: data.subreddit,
    riskScore: data.riskScore,
    timestamp: new Date().toISOString(),
  })
}

const emitDashboardRefresh = (payload) => {
  const io = getIO()
  if (!io || !shouldEmit(`refresh:${payload?.subreddit}:${payload?.range}`)) return
  io.to('analytics-dashboard').emit('analytics:dashboard-refresh', {
    subreddit: payload.subreddit,
    range: payload.range,
    delta: true,
    timestamp: new Date().toISOString(),
  })
}

const emitVisualizationData = (chartKey, data) => {
  const io = getIO()
  if (!io || !shouldEmit(`chart:${chartKey}`)) return
  io.to('analytics-dashboard').emit('analytics:chart', {
    chartKey,
    delta: Array.isArray(data) ? data.slice(-12) : data,
    timestamp: new Date().toISOString(),
  })
}

const emitLiveMetrics = (metrics) => {
  const io = getIO()
  if (!io || !shouldEmit('live-metrics')) return
  io.to('analytics-dashboard').emit('analytics:live-metrics', {
    activeIncidents: metrics.activeIncidents ?? metrics.liveIncidents,
    velocity: metrics.velocity,
    lastScan: metrics.lastScan,
    timestamp: new Date().toISOString(),
  })
}

module.exports = {
  initAnalyticsSocketHandlers,
  emitAnalyticsUpdate,
  emitDashboardRefresh,
  emitVisualizationData,
  emitLiveMetrics,
}
