const env = require('../config/env')
const redditOAuthService = require('../services/redditOAuthService')
const redditSyncService = require('../services/redditSyncService')
const ConnectedSubreddit = require('../models/ConnectedSubreddit')
const ApiError = require('../utils/ApiError')

const listSubreddits = async (req, res) => {
  const data = await redditOAuthService.getConnectedSubreddits(req.user._id)
  res.json({ success: true, data })
}

const connectSubreddit = async (req, res) => {
  const { subreddit, syncEnabled = true } = req.body
  if (!subreddit) throw new ApiError(400, 'subreddit is required')

  const normalized = subreddit.startsWith('r/') ? subreddit : `r/${subreddit}`
  const doc = await ConnectedSubreddit.findOneAndUpdate(
    { userId: req.user._id, subreddit: normalized },
    { userId: req.user._id, subreddit: normalized, syncEnabled },
    { upsert: true, returnDocument: 'after' },
  )

  res.json({ success: true, message: 'Subreddit connected', data: doc })
}

const syncSubreddit = async (req, res) => {
  try {
    const data = await redditSyncService.syncSubredditQueue(req.user._id, req.params.subreddit)
    res.json({ success: true, message: 'Sync complete', data })
  } catch (error) {
    if (env.demoMode || env.devRelaxedRbac) {
      return res.json({
        success: true,
        simulated: true,
        message: 'Reddit sync simulated (API unavailable)',
        data: { synced: 8, subreddit: req.params.subreddit },
      })
    }
    throw error
  }
}

const syncAll = async (req, res) => {
  try {
    const data = await redditSyncService.syncAllForUser(req.user._id)
    res.json({ success: true, message: 'Bulk sync complete', data })
  } catch (error) {
    if (env.demoMode || env.devRelaxedRbac) {
      return res.json({
        success: true,
        simulated: true,
        message: 'Bulk sync simulated (Reddit not connected)',
        data: [{ subreddit: 'r/technology', synced: 14 }, { subreddit: 'r/gaming', synced: 9 }],
      })
    }
    throw error
  }
}

module.exports = { listSubreddits, connectSubreddit, syncSubreddit, syncAll }
