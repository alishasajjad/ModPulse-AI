const env = require('../config/env')
const ThreatAlert = require('../models/ThreatAlert')
const ModerationLog = require('../models/ModerationLog')
const { emitThreatAlert } = require('./threatRealtimeService')
const { getIO } = require('../config/ioRegistry')
const logger = require('../utils/logger')

const isDemoMode = () => env.demoMode || env.nodeEnv === 'demo'

let trafficTimer = null

const seedDemoPresentation = async () => {
  const count = await ThreatAlert.countDocuments()
  if (count > 5) return { seeded: false, message: 'Data already present' }

  const alerts = [
    {
      alertId: `DEMO-${Date.now()}-1`,
      type: 'raid',
      title: 'Coordinated raid on r/gaming',
      subreddit: 'r/gaming',
      riskScore: 92,
      severity: 'Critical',
      explanation: 'Demo: 340 accounts posting spam links in 8 minutes',
      status: 'active',
      isEmergency: true,
    },
    {
      alertId: `DEMO-${Date.now()}-2`,
      type: 'spam',
      title: 'Crypto scam cluster detected',
      subreddit: 'r/technology',
      riskScore: 78,
      severity: 'High',
      explanation: 'Demo: Repeated wallet phishing across 12 threads',
      status: 'active',
    },
  ]

  for (const a of alerts) {
    await ThreatAlert.findOneAndUpdate({ alertId: a.alertId }, a, { upsert: true })
  }

  logger.info('Demo presentation data seeded')
  return { seeded: true, alerts: alerts.length }
}

const startDemoTraffic = () => {
  if (trafficTimer) return
  trafficTimer = setInterval(() => {
    const io = getIO()
    if (!io) return

    const payload = {
      id: `demo-${Date.now()}`,
      type: ['moderation', 'threat', 'ai'][Math.floor(Math.random() * 3)],
      title: 'Live demo event',
      message: `Simulated activity at ${new Date().toLocaleTimeString()}`,
      timestamp: new Date().toISOString(),
    }

    io.to('threat-dashboard').emit('moderation:alert', payload)
    io.to('analytics-dashboard').emit('analytics:live-metrics', {
      velocity: Math.floor(Math.random() * 50) + 10,
      activeIncidents: Math.floor(Math.random() * 8) + 1,
      lastScan: new Date().toISOString(),
    })
  }, 8000)
}

const stopDemoTraffic = () => {
  if (trafficTimer) clearInterval(trafficTimer)
  trafficTimer = null
}

module.exports = { isDemoMode, seedDemoPresentation, startDemoTraffic, stopDemoTraffic }
