const logger = require('../utils/logger')

const metrics = {
  requests: 0,
  errors: 0,
  slowRequests: 0,
  avgResponseMs: 0,
  websocketConnections: 0,
}

const requestMetrics = (req, res, next) => {
  const start = process.hrtime.bigint()
  metrics.requests += 1

  res.on('finish', () => {
    const ms = Number(process.hrtime.bigint() - start) / 1e6
    metrics.avgResponseMs = Math.round((metrics.avgResponseMs * 0.9 + ms * 0.1) * 10) / 10

    if (ms > 2000) {
      metrics.slowRequests += 1
      logger.warn('Slow request', { method: req.method, path: req.originalUrl, ms: Math.round(ms) })
    }
    if (res.statusCode >= 500) metrics.errors += 1
  })

  next()
}

const getMetrics = () => ({
  ...metrics,
  memory: process.memoryUsage(),
  uptime: process.uptime(),
})

module.exports = { requestMetrics, getMetrics, metrics }
