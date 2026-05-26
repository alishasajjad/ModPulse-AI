const analyticsService = require('./analyticsService')
const logger = require('../utils/devvitLogger')

const SUBREDDITS = ['all', 'r/gaming', 'r/technology', 'r/worldnews']
const RANGES = ['24h', '7d']

let intervalId = null

const warmSnapshots = async () => {
  for (const subreddit of SUBREDDITS) {
    for (const range of RANGES) {
      try {
        await analyticsService.refreshDashboardSnapshot({ subreddit, range })
      } catch (err) {
        logger.warn('Snapshot warm failed', { subreddit, range, error: err.message })
      }
    }
  }
}

const startSnapshotRefreshJob = (intervalMs = 120_000) => {
  if (intervalId) return
  setTimeout(() => warmSnapshots().catch(() => {}), 5000)
  intervalId = setInterval(() => warmSnapshots().catch(() => {}), intervalMs)
  logger.info('Background analytics snapshot job started', { intervalMs })
}

const stopSnapshotRefreshJob = () => {
  if (intervalId) {
    clearInterval(intervalId)
    intervalId = null
  }
}

module.exports = { startSnapshotRefreshJob, stopSnapshotRefreshJob, warmSnapshots }
