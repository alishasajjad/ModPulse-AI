const helmet = require('helmet')
const rateLimit = require('express-rate-limit')
const env = require('../config/env')

const stripXss = (str) =>
  String(str)
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '')

const securityHeaders = helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy:
    env.nodeEnv === 'production'
      ? {
          directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            imgSrc: ["'self'", 'data:', 'https:'],
            connectSrc: ["'self'", ...env.corsOrigin.split(',').map((o) => o.trim())],
          },
        }
      : false,
  hsts: env.nodeEnv === 'production' ? { maxAge: 31536000, includeSubDomains: true } : false,
})

const apiLimiter = rateLimit({
  windowMs: env.rateLimitWindowMs,
  max: env.rateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later' },
})

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: env.nodeEnv === 'production' ? 15 : 100,
  skipSuccessfulRequests: true,
  message: { success: false, message: 'Too many auth attempts. Try again later.' },
})

const sanitizeBody = (req, res, next) => {
  const walk = (obj) => {
    if (!obj || typeof obj !== 'object') return
    for (const key of Object.keys(obj)) {
      if (typeof obj[key] === 'string') {
        obj[key] = stripXss(obj[key].trim())
      } else if (typeof obj[key] === 'object') walk(obj[key])
    }
  }
  walk(req.body)
  next()
}

module.exports = { securityHeaders, apiLimiter, authLimiter, sanitizeBody, stripXss }
