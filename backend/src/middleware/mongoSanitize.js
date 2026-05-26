const mongoSanitize = require('mongo-sanitize')

const sanitizeValue = (value) => {
  if (value === null || value === undefined) return value
  if (typeof value === 'string') return mongoSanitize(value.trim())
  if (Array.isArray(value)) return value.map(sanitizeValue)
  if (typeof value === 'object') {
    const out = {}
    for (const [k, v] of Object.entries(value)) {
      out[mongoSanitize(k)] = sanitizeValue(v)
    }
    return out
  }
  return value
}

const mongoSanitizeMiddleware = (req, res, next) => {
  if (req.body) req.body = sanitizeValue(req.body)
  if (req.query) req.query = sanitizeValue(req.query)
  if (req.params) req.params = sanitizeValue(req.params)
  next()
}

module.exports = { mongoSanitizeMiddleware }
