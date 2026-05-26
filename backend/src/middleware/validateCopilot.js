const ApiError = require('../utils/ApiError')
const { COPILOT_ACTIONS } = require('../utils/interventionLogic')

const VALID_RANGES = ['24h', '7d', '30d']

const validateCopilotQuery = (req, res, next) => {
  const { subreddit, range, limit, status } = req.query

  if (range && !VALID_RANGES.includes(range)) {
    return next(new ApiError(400, `Invalid range. Use: ${VALID_RANGES.join(', ')}`))
  }

  if (limit) {
    const n = parseInt(limit, 10)
    if (Number.isNaN(n) || n < 1 || n > 100) {
      return next(new ApiError(400, 'limit must be 1–100'))
    }
  }

  if (subreddit && !subreddit.startsWith('r/') && subreddit !== 'all') {
    req.query.subreddit = `r/${subreddit.replace(/^r\//, '')}`
  }

  next()
}

const validateCopilotAction = (req, res, next) => {
  const { actionType } = req.body

  if (!actionType) {
    return next(new ApiError(400, 'actionType is required'))
  }

  if (!COPILOT_ACTIONS.includes(actionType)) {
    return next(
      new ApiError(400, `Invalid actionType. Must be one of: ${COPILOT_ACTIONS.join(', ')}`),
    )
  }

  next()
}

module.exports = { validateCopilotQuery, validateCopilotAction, VALID_RANGES }
