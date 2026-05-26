const { Server } = require('socket.io')
const env = require('./env')
const { setIO, getIO } = require('./ioRegistry')

const createSocketServer = (httpServer) => {
  const existing = getIO()
  if (existing) return existing

  const corsOrigins =
    env.corsOrigin === '*'
      ? true
      : env.corsOrigin.split(',').map((o) => o.trim())

  const io = new Server(httpServer, {
    cors: {
      origin: corsOrigins,
      methods: ['GET', 'POST'],
      credentials: true,
    },
    path: '/socket.io',
    transports: ['websocket', 'polling'],
    pingTimeout: 60000,
    pingInterval: 25000,
    connectionStateRecovery: {
      maxDisconnectionDuration: 120000,
    },
  })

  const jwt = require('jsonwebtoken')
  const { initThreatSocketHandlers } = require('../services/threatRealtimeService')
  const { initCopilotSocketHandlers } = require('../services/copilotRealtimeService')
  const { initAnalyticsSocketHandlers } = require('../services/analyticsRealtimeService')

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token
    if (!token || env.authDisabled) {
      socket.userId = 'dev-user'
      return next()
    }
    try {
      const payload = jwt.verify(token, env.jwtAccessSecret)
      socket.userId = payload.sub
      next()
    } catch {
      next(new Error('Unauthorized'))
    }
  })

  io.on('connection', (socket) => {
    console.log(`[Socket.io] Client connected: ${socket.id}`)
    socket.join('threat-dashboard')
    socket.join('copilot-dashboard')
    socket.join('analytics-dashboard')
    if (socket.userId) socket.join(`user:${socket.userId}`)

    socket.on('user:subscribe', () => {
      if (socket.userId) socket.join(`user:${socket.userId}`)
    })

    socket.emit('modpulse:connected', {
      message: 'Connected to ModPulse AI real-time streams',
      timestamp: new Date().toISOString(),
    })

    initThreatSocketHandlers(socket)
    initCopilotSocketHandlers(socket)
    initAnalyticsSocketHandlers(socket)

    socket.on('disconnect', (reason) => {
      console.log(`[Socket.io] Client disconnected: ${socket.id} (${reason})`)
    })
  })

  setIO(io)
  console.log('[Socket.io] Server attached to HTTP server at /socket.io')
  return io
}

module.exports = { createSocketServer, getIO }
