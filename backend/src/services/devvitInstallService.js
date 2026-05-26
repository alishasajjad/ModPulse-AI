const SubredditInstallation = require('../models/SubredditInstallation')
const { formatSubreddit } = require('../utils/redditNormalizer')
const logger = require('../utils/devvitLogger')

const installSubreddit = async ({ subreddit, subredditId, installedBy, settings = {} }) => {
  const name = formatSubreddit(subreddit)
  const doc = await SubredditInstallation.findOneAndUpdate(
    { subreddit: name },
    {
      subreddit: name,
      subredditId,
      installedBy,
      status: 'active',
      installedAt: new Date(),
      settings: {
        autoAnalyze: settings.autoAnalyze !== false,
        autoAlertThreshold: settings.autoAlertThreshold ?? 55,
        monitorComments: settings.monitorComments !== false,
        monitorPosts: settings.monitorPosts !== false,
        monitorReports: settings.monitorReports !== false,
        monitorModQueue: settings.monitorModQueue !== false,
      },
    },
    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
  )
  logger.info('Subreddit installed', { subreddit: name })
  return doc
}

const uninstallSubreddit = async (subreddit) => {
  const name = formatSubreddit(subreddit)
  const doc = await SubredditInstallation.findOneAndUpdate(
    { subreddit: name },
    { status: 'paused' },
    { returnDocument: 'after' },
  )
  logger.info('Subreddit paused', { subreddit: name })
  return doc
}

const getInstallation = async (subreddit) => {
  return SubredditInstallation.findOne({ subreddit: formatSubreddit(subreddit) }).lean()
}

const listInstallations = async () => {
  return SubredditInstallation.find({ status: 'active' }).sort({ installedAt: -1 }).lean()
}

const isSubredditActive = async (subreddit) => {
  const inst = await getInstallation(subreddit)
  return inst?.status === 'active'
}

const recordEventStats = async (subreddit) => {
  await SubredditInstallation.updateOne(
    { subreddit: formatSubreddit(subreddit) },
    { $inc: { 'stats.eventsProcessed': 1 }, $set: { 'stats.lastEventAt': new Date() } },
  )
}

module.exports = {
  installSubreddit,
  uninstallSubreddit,
  getInstallation,
  listInstallations,
  isSubredditActive,
  recordEventStats,
}
