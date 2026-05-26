const env = require('../config/env')
const redditOAuthService = require('../services/redditOAuthService')
const ApiError = require('../utils/ApiError')

const startOAuth = async (req, res) => {
  if (!redditOAuthService.isConfigured()) {
    if (env.demoMode || env.devRelaxedRbac) {
      return res.json({
        success: true,
        simulated: true,
        message: 'Reddit OAuth unavailable — demo connection simulated',
        data: {
          url: `${env.modpulsePublicUrl}/settings?reddit=connected&demo=1`,
        },
      })
    }
    throw new ApiError(503, 'Reddit OAuth is not configured. Set REDDIT_CLIENT_ID and REDDIT_CLIENT_SECRET.')
  }
  const url = redditOAuthService.buildAuthUrl(req.user._id)
  res.json({ success: true, data: { url } })
}

const handleCallback = async (req, res) => {
  const { code, state, error } = req.query
  if (error) {
    return res.redirect(`${env.modpulsePublicUrl}/settings?reddit=error`)
  }
  if (!code || !state) {
    throw new ApiError(400, 'Missing OAuth code or state')
  }

  const parsed = redditOAuthService.parseState(state)
  if (!parsed?.userId) {
    throw new ApiError(400, 'Invalid OAuth state')
  }

  await redditOAuthService.connectUserReddit(parsed.userId, code)
  res.redirect(`${env.modpulsePublicUrl}/settings?reddit=connected`)
}

module.exports = { startOAuth, handleCallback }
