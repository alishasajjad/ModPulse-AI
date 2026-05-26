const mongoose = require('mongoose')
const env = require('../config/env')
const { getMetrics } = require('../middleware/metrics')

const getHealth = async (req, res) => {
  const dbState = mongoose.connection.readyState
  const dbStatus = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  }

  res.json({
    success: true,
    service: 'ModPulse AI — SaaS Moderation Platform',
    status: dbState === 1 ? 'ok' : 'degraded',
    version: '2.0.0',
    timestamp: new Date().toISOString(),
    environment: env.nodeEnv,
    database: dbStatus[dbState] || 'unknown',
    auth: env.authDisabled ? 'disabled' : 'jwt',
    redditOAuth: Boolean(env.redditClientId && env.redditClientSecret),
    demoMode: env.demoMode,
  })
}

const getMetricsHandler = async (req, res) => {
  res.json({ success: true, data: getMetrics() })
}

module.exports = { getHealth, getMetrics: getMetricsHandler }
