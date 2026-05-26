const express = require('express')
const redditController = require('../controllers/redditController')
const { authorize } = require('../middleware/auth')
const asyncHandler = require('../utils/asyncHandler')

const router = express.Router()

router.get('/subreddits', asyncHandler(redditController.listSubreddits))
router.post('/connect', authorize('super_admin', 'moderator'), asyncHandler(redditController.connectSubreddit))
router.post('/sync', authorize('super_admin', 'moderator'), asyncHandler(redditController.syncAll))
router.post(
  '/sync/:subreddit',
  authorize('super_admin', 'moderator'),
  asyncHandler(redditController.syncSubreddit),
)

module.exports = router
