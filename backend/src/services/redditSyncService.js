const ConnectedSubreddit = require('../models/ConnectedSubreddit')
const { redditApiGet } = require('./redditOAuthService')
const { enqueueRedditEvent } = require('./redditEventQueue')
const { runModerationPipeline } = require('./moderationPipelineService')

const syncSubredditQueue = async (userId, subreddit) => {
  const name = subreddit.replace(/^r\//, '')
  let listing
  try {
    listing = await redditApiGet(userId, `/r/${name}/new`, { limit: 25 })
  } catch (error) {
    return { synced: 0, error: error.message }
  }

  const posts = listing?.data?.children || []
  let synced = 0

  for (const post of posts) {
    const d = post.data
    const text = [d.title, d.selftext].filter(Boolean).join('\n')
    if (!text) continue

    try {
      const { analysis, log } = await runModerationPipeline({
        commentText: text.slice(0, 5000),
        subreddit: `r/${name}`,
        username: d.author,
      })

      await enqueueRedditEvent({
        type: 'post',
        subreddit: `r/${name}`,
        postId: d.id,
        author: d.author,
        analysis,
        logId: log._id,
      })
      synced += 1
    } catch {
      /* continue batch */
    }
  }

  await ConnectedSubreddit.updateOne(
    { userId, subreddit: `r/${name}` },
    { lastSyncAt: new Date() },
  )

  return { synced, posts: posts.length }
}

const syncAllForUser = async (userId) => {
  const subs = await ConnectedSubreddit.find({ userId, syncEnabled: true }).lean()
  const results = []
  for (const sub of subs) {
    const result = await syncSubredditQueue(userId, sub.subreddit)
    results.push({ subreddit: sub.subreddit, ...result })
  }
  return results
}

module.exports = { syncSubredditQueue, syncAllForUser }
