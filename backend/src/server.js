const http = require('http')
const app = require('./app')
const { connectDatabase, disconnectDatabase } = require('./config/database')
const { initializeDatabase } = require('./config/databaseInit')
const { createSocketServer } = require('./config/socket')
const env = require('./config/env')
const { validateEnv } = require('./config/validateEnv')
const logger = require('./utils/logger')
const { startDemoTraffic } = require('./services/demoModeService')
const { runAllSeeds } = require('./services/seedOrchestrator')
const { startThreatMonitor, stopThreatMonitor } = require('./services/threatMonitorService')
const { startCopilotMonitor, stopCopilotMonitor } = require('./services/copilotMonitorService')
const { startAnalyticsMonitor, stopAnalyticsMonitor } = require('./services/analyticsMonitorService')
const threatDetectionService = require('./services/threatDetectionService')
const { startRedditEventQueue } = require('./services/redditEventQueue')
const { processRedditEvent } = require('./services/redditEventProcessor')
const { startSnapshotRefreshJob, stopSnapshotRefreshJob } = require('./services/snapshotRefreshJob')
const { ensureDefaultAdmin } = require('./services/authService')
const { startAutomationScheduler, stopAutomationScheduler } = require('./services/automationScheduler')

let httpServer = null

const startServer = async () => {
  try {
    validateEnv()
    await connectDatabase()
    await initializeDatabase()
    await ensureDefaultAdmin()

    if (env.seedOnStartup) {
      await runAllSeeds()
    }

    startRedditEventQueue(async (job) => processRedditEvent(job.payload))
    startSnapshotRefreshJob(120_000)

    httpServer = http.createServer(app)
    createSocketServer(httpServer)

    const getRecentLogs = async () => threatDetectionService.fetchLogs('all', '24h')

    startThreatMonitor(getRecentLogs, 60000)
    startCopilotMonitor(50000)
    startAnalyticsMonitor(55000)
    startAutomationScheduler(300_000)

    if (env.demoMode) {
      startDemoTraffic()
      logger.info('Demo mode: live traffic simulation enabled')
    }

    await new Promise((resolve, reject) => {
      httpServer.on('error', (err) => {
        if (err.code === 'EADDRINUSE') {
          console.error(
            `[Server] Port ${env.port} in use. Stop other instances: npx kill-port ${env.port}`,
          )
        }
        reject(err)
      })

      httpServer.listen(env.port, () => {
        console.log(`ModPulse AI Backend running on port ${env.port}`)
        console.log(`Environment: ${env.nodeEnv}`)
        console.log(`Database: ${env.mongodbUri.replace(/:[^:@]+@/, ':****@')}`)
        console.log(`Health: http://localhost:${env.port}/health`)
        console.log(`WebSocket: ws://localhost:${env.port}/socket.io`)
        resolve()
      })
    })
  } catch (error) {
    console.error('Failed to start server:', error.message)
    process.exit(1)
  }
}

const shutdown = async (signal) => {
  console.log(`\n[Server] ${signal} received — shutting down gracefully`)
  stopThreatMonitor()
  stopCopilotMonitor()
  stopAnalyticsMonitor()
  stopSnapshotRefreshJob()
  stopAutomationScheduler()

  if (httpServer) {
    await new Promise((resolve) => {
      httpServer.close(() => {
        console.log('[Server] HTTP server closed')
        resolve()
      })
    })
  }

  await disconnectDatabase()
  process.exit(0)
}

process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('SIGINT', () => shutdown('SIGINT'))

startServer()
