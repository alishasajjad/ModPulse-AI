const ModerationQueue = require('../models/ModerationQueue')
const { emitCopilotAlert, emitQueueUpdate, emitCopilotMetrics } = require('./copilotRealtimeService')

let monitorInterval = null

const startCopilotMonitor = (intervalMs = 50000) => {
  if (monitorInterval) return

  monitorInterval = setInterval(async () => {
    try {
      const pending = await ModerationQueue.countDocuments({
        status: { $in: ['pending', 'escalated'] },
      })

      const critical = await ModerationQueue.find({
        status: 'escalated',
        updatedAt: { $gte: new Date(Date.now() - 120000) },
      })
        .limit(1)
        .lean()

      if (critical.length) {
        const item = critical[0]
        emitCopilotAlert({
          type: 'escalation',
          title: `Escalated case: ${item.username}`,
          subreddit: item.subreddit,
          severity: 'critical',
          risk: item.priorityScore,
          action: item.suggestedAction,
          queueId: item.queueId,
        })
      }

      emitQueueUpdate({ pendingCount: pending, type: 'metrics_sync' })
      emitCopilotMetrics({ pendingQueue: pending, criticalCount: critical.length })
    } catch (err) {
      console.warn('[CopilotMonitor]', err.message)
    }
  }, intervalMs)
}

const stopCopilotMonitor = () => {
  if (monitorInterval) {
    clearInterval(monitorInterval)
    monitorInterval = null
  }
}

module.exports = { startCopilotMonitor, stopCopilotMonitor }
