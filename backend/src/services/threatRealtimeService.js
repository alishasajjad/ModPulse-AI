const { getIO } = require('../config/ioRegistry')

const initThreatSocketHandlers = (socket) => {
  socket.on('threat:subscribe', (payload = {}) => {
    const room =
      payload.subreddit && payload.subreddit !== 'all'
        ? `threat:${payload.subreddit}`
        : 'threat-dashboard'
    socket.join(room)
    socket.emit('threat:subscribed', { room })
  })
}

const emitThreatAlert = (alert) => {
  const io = getIO()
  if (!io) return

  const payload = {
    id: alert.alertId || alert._id,
    type: alert.type,
    title: alert.title,
    subreddit: alert.subreddit,
    risk: alert.riskScore,
    severity: alert.severity?.toLowerCase() || 'medium',
    impact: alert.impact,
    explanation: alert.explanation,
    isEmergency: alert.isEmergency,
    time: alert.detectedAt ? new Date(alert.detectedAt).getTime() : Date.now(),
    recommendations: alert.recommendations,
  }

  io.to('threat-dashboard').emit('threat:alert', payload)
  io.to(`threat:${alert.subreddit}`).emit('threat:alert', payload)

  if (alert.isEmergency) {
    io.to('threat-dashboard').emit('threat:emergency', {
      ...payload,
      message: `EMERGENCY: ${alert.title} on ${alert.subreddit}`,
    })
  }
}

const emitModerationAlert = (data) => {
  const io = getIO()
  if (!io) return
  io.to('threat-dashboard').emit('moderation:alert', {
    ...data,
    type: data.type || 'warning',
    timestamp: new Date().toISOString(),
  })
}

const emitThreatMetrics = (metrics) => {
  const io = getIO()
  if (!io) return
  io.to('threat-dashboard').emit('threat:metrics', {
    ...metrics,
    timestamp: new Date().toISOString(),
  })
}

module.exports = {
  initThreatSocketHandlers,
  emitThreatAlert,
  emitModerationAlert,
  emitThreatMetrics,
}
