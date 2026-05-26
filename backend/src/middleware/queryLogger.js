const SLOW_MS = 500

const queryLogger = (req, res, next) => {
  const start = Date.now()
  res.on('finish', () => {
    const ms = Date.now() - start
    if (ms >= SLOW_MS) {
      console.warn(`[Perf] ${req.method} ${req.originalUrl} ${res.statusCode} ${ms}ms`)
    } else if (process.env.LOG_ALL_REQUESTS === 'true') {
      console.log(`[Perf] ${req.method} ${req.originalUrl} ${res.statusCode} ${ms}ms`)
    }
  })
  next()
}

module.exports = { queryLogger }
