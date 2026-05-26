const ApiError = require('../utils/ApiError')

const VALID_RANGES = ['24h', '7d', '30d']

const validateAnalyticsQuery = (req, res, next) => {
  const { subreddit, range } = req.query

  if (range && !VALID_RANGES.includes(range)) {
    return next(new ApiError(400, `Invalid range. Use: ${VALID_RANGES.join(', ')}`))
  }

  if (subreddit && !subreddit.startsWith('r/') && subreddit !== 'all') {
    req.query.subreddit = `r/${subreddit.replace(/^r\//, '')}`
  }

  next()
}

module.exports = { validateAnalyticsQuery, VALID_RANGES }
