const crypto = require('crypto')
const env = require('../config/env')
const ApiError = require('../utils/ApiError')

const verifySignature = (rawBody, signature) => {
  if (!env.devvitWebhookSecret || !signature) return false
  const expected = crypto
    .createHmac('sha256', env.devvitWebhookSecret)
    .update(rawBody)
    .digest('hex')
  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature))
  } catch {
    return false
  }
}

const devvitAuth = (req, res, next) => {
  const apiKey = req.headers['x-modpulse-devvit-key'] || req.headers['x-api-key']
  const signature = req.headers['x-modpulse-signature']

  if (env.devvitApiKey && apiKey === env.devvitApiKey) {
    return next()
  }

  if (req.rawBody && verifySignature(req.rawBody, signature)) {
    return next()
  }

  if (env.nodeEnv === 'development' && env.devvitAllowOpenInDev) {
    return next()
  }

  return next(new ApiError(401, 'Unauthorized Devvit integration request'))
}

module.exports = { devvitAuth, verifySignature }
