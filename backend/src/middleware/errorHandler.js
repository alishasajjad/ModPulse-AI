const ApiError = require('../utils/ApiError')

const notFoundHandler = (req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`))
}

const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500
  let message = err.message || 'Internal Server Error'

  if (err.name === 'ValidationError' && err.errors) {
    statusCode = 400
    const first = Object.values(err.errors)[0]
    message = first?.message || message
  }

  if (process.env.NODE_ENV !== 'production' && statusCode !== 401) {
    console.error('[Error]', err)
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(err.details && { details: err.details }),
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  })
}

module.exports = { notFoundHandler, errorHandler }
