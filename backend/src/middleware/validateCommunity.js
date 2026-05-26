const ApiError = require('../utils/ApiError')

const VALID_RANGES = ['24h', '7d', '30d']

const validateCommunityQuery = (req, res, next) => {
  const { subreddit, range } = req.query

  if (range && !VALID_RANGES.includes(range)) {
    return next(
      new ApiError(400, `Invalid range. Must be one of: ${VALID_RANGES.join(', ')}`),
    )
  }

  if (subreddit && typeof subreddit !== 'string') {
    return next(new ApiError(400, 'subreddit must be a string'))
  }

  if (subreddit && subreddit.length > 100) {
    return next(new ApiError(400, 'subreddit exceeds max length'))
  }

  if (subreddit && !subreddit.startsWith('r/') && subreddit !== 'all') {
    req.query.subreddit = `r/${subreddit.replace(/^r\//, '')}`
  }

  next()
}

module.exports = { validateCommunityQuery, VALID_RANGES }
