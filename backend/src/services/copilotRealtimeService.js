const { getIO } = require('../config/ioRegistry')

const initCopilotSocketHandlers = (socket) => {
  socket.on('copilot:subscribe', (payload = {}) => {
    socket.join('copilot-dashboard')
    if (payload.moderatorId) socket.join(`copilot:${payload.moderatorId}`)
    if (payload.subreddit && payload.subreddit !== 'all') {
      socket.join(`copilot:${payload.subreddit}`)
    }
    socket.emit('copilot:subscribed', {
      rooms: ['copilot-dashboard'],
      timestamp: new Date().toISOString(),
    })
  })
}

const emitCopilotAlert = (alert) => {
  const io = getIO()
  if (!io) return
  const payload = { ...alert, timestamp: new Date().toISOString() }
  io.to('copilot-dashboard').emit('copilot:alert', payload)
  if (alert.subreddit) {
    io.to(`copilot:${alert.subreddit}`).emit('copilot:alert', payload)
  }
}

const emitQueueUpdate = (update) => {
  const io = getIO()
  if (!io) return
  io.to('copilot-dashboard').emit('copilot:queue', {
    ...update,
    timestamp: new Date().toISOString(),
  })
}

const emitRecommendation = (recommendation) => {
  const io = getIO()
  if (!io) return
  io.to('copilot-dashboard').emit('copilot:recommendation', {
    ...recommendation,
    timestamp: new Date().toISOString(),
  })
}

const emitIntervention = (intervention) => {
  const io = getIO()
  if (!io) return
  io.to('copilot-dashboard').emit('copilot:intervention', {
    ...intervention,
    timestamp: new Date().toISOString(),
  })
  if (intervention.severity === 'Critical' || intervention.severity === 'critical') {
    io.to('copilot-dashboard').emit('copilot:emergency', intervention)
  }
}

const emitCopilotAction = (action) => {
  const io = getIO()
  if (!io) return
  io.to('copilot-dashboard').emit('copilot:action', {
    ...action,
    timestamp: new Date().toISOString(),
  })
}

const emitCopilotMetrics = (metrics) => {
  const io = getIO()
  if (!io) return
  io.to('copilot-dashboard').emit('copilot:metrics', {
    ...metrics,
    timestamp: new Date().toISOString(),
  })
}

module.exports = {
  initCopilotSocketHandlers,
  emitCopilotAlert,
  emitQueueUpdate,
  emitRecommendation,
  emitIntervention,
  emitCopilotAction,
  emitCopilotMetrics,
}
