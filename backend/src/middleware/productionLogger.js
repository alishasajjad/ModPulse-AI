const env = require('../config/env')

const productionLogger = (req, res, next) => {
  if (env.nodeEnv !== 'production') return next()

  const start = Date.now()
  res.on('finish', () => {
    const ms = Date.now() - start
    if (res.statusCode >= 400 || ms > 2000) {
      console.log(
        JSON.stringify({
          level: res.statusCode >= 500 ? 'error' : 'warn',
          method: req.method,
          path: req.originalUrl,
          status: res.statusCode,
          ms,
          userId: req.user?._id,
        }),
      )
    }
  })
  next()
}

module.exports = { productionLogger }
