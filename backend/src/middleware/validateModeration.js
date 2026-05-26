const ApiError = require('../utils/ApiError')

const validateAnalyzeComment = (req, res, next) => {
  const { commentText } = req.body

  if (commentText === undefined || commentText === null) {
    return next(new ApiError(400, 'commentText is required'))
  }

  if (typeof commentText !== 'string') {
    return next(new ApiError(400, 'commentText must be a string'))
  }

  const trimmed = commentText.trim()

  if (trimmed.length === 0) {
    return next(new ApiError(400, 'commentText cannot be empty'))
  }

  if (trimmed.length > 10000) {
    return next(new ApiError(400, 'commentText exceeds maximum length of 10000 characters'))
  }

  req.body.commentText = trimmed

  if (req.body.subreddit !== undefined && req.body.subreddit !== null) {
    if (typeof req.body.subreddit !== 'string') {
      return next(new ApiError(400, 'subreddit must be a string'))
    }
    const sub = req.body.subreddit.trim()
    req.body.subreddit = sub.startsWith('r/') ? sub : `r/${sub}`
  }

  next()
}

module.exports = { validateAnalyzeComment }
