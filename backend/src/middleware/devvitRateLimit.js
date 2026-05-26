const ApiError = require('../utils/ApiError')

const windows = new Map()
const WINDOW_MS = 60_000
const MAX_PER_SUBREDDIT = 120
const MAX_GLOBAL = 600

const devvitRateLimit = (req, res, next) => {
  const subreddit = req.body?.subreddit?.name || req.body?.subreddit || 'global'
  const now = Date.now()

  const check = (key, limit) => {
    const bucket = windows.get(key) || { count: 0, resetAt: now + WINDOW_MS }
    if (now > bucket.resetAt) {
      bucket.count = 0
      bucket.resetAt = now + WINDOW_MS
    }
    bucket.count += 1
    windows.set(key, bucket)
    if (bucket.count > limit) return false
    return true
  }

  if (!check('global', MAX_GLOBAL) || !check(String(subreddit), MAX_PER_SUBREDDIT)) {
    return next(new ApiError(429, 'Devvit rate limit exceeded — retry shortly'))
  }

  next()
}

module.exports = { devvitRateLimit }
