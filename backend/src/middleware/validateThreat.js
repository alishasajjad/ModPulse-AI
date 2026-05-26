const ApiError = require('../utils/ApiError')

const VALID_RANGES = ['24h', '7d', '30d']
const VALID_STATUSES = ['active', 'monitoring', 'resolved', 'escalated']

const validateThreatQuery = (req, res, next) => {
  const { subreddit, range, limit, status } = req.query

  if (range && !VALID_RANGES.includes(range)) {
    return next(
      new ApiError(400, `Invalid range. Must be one of: ${VALID_RANGES.join(', ')}`),
    )
  }

  if (status && !VALID_STATUSES.includes(status)) {
    return next(
      new ApiError(400, `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}`),
    )
  }

  if (limit) {
    const n = parseInt(limit, 10)
    if (Number.isNaN(n) || n < 1 || n > 100) {
      return next(new ApiError(400, 'limit must be between 1 and 100'))
    }
  }

  if (subreddit && typeof subreddit !== 'string') {
    return next(new ApiError(400, 'subreddit must be a string'))
  }

  if (subreddit && !subreddit.startsWith('r/') && subreddit !== 'all') {
    req.query.subreddit = `r/${subreddit.replace(/^r\//, '')}`
  }

  next()
}

module.exports = { validateThreatQuery, VALID_RANGES }
