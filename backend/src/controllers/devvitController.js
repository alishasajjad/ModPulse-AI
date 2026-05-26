const devvitInstall = require('../services/devvitInstallService')
const { processRedditEvent } = require('../services/redditEventProcessor')
const { enqueueRedditEvent, getQueueStats } = require('../services/redditEventQueue')
const redditMock = require('../services/redditMockSimulator')
const ApiError = require('../utils/ApiError')

const ingestEvent = async (req, res) => {
  const payload = req.body?.payload || req.body
  if (!payload?.eventType && !payload?.type) {
    throw new ApiError(400, 'eventType is required')
  }

  const eventId =
    payload.eventId ||
    payload.id ||
    `${payload.eventType}:${payload.subreddit?.name || payload.subreddit}:${Date.now()}`

  enqueueRedditEvent({ eventId, payload })

  res.status(202).json({
    success: true,
    message: 'Reddit event queued for processing',
    data: { eventId, queue: getQueueStats() },
  })
}

const ingestEventSync = async (req, res) => {
  const payload = req.body?.payload || req.body
  const result = await processRedditEvent(payload)
  res.json({ success: true, data: result })
}

const install = async (req, res) => {
  const { subreddit, subredditId, installedBy, settings } = req.body
  if (!subreddit) throw new ApiError(400, 'subreddit is required')

  const doc = await devvitInstall.installSubreddit({
    subreddit,
    subredditId,
    installedBy,
    settings,
  })

  res.status(201).json({ success: true, data: doc })
}

const uninstall = async (req, res) => {
  const subreddit = req.params.subreddit || req.body.subreddit
  if (!subreddit) throw new ApiError(400, 'subreddit is required')
  const doc = await devvitInstall.uninstallSubreddit(subreddit)
  res.json({ success: true, data: doc })
}

const listInstallations = async (req, res) => {
  const docs = await devvitInstall.listInstallations()
  res.json({ success: true, count: docs.length, data: docs })
}

const getStatus = async (req, res) => {
  const installations = await devvitInstall.listInstallations()
  res.json({
    success: true,
    data: {
      integration: 'reddit-devvit',
      activeSubreddits: installations.length,
      queue: getQueueStats(),
      installations,
    },
  })
}

const simulateMock = async (req, res) => {
  const { subreddit = 'r/gaming', count = 5, types = ['comment', 'post', 'report'] } = req.body
  await devvitInstall.installSubreddit({ subreddit, installedBy: 'mock-simulator' })
  const result = await redditMock.simulateBatch({ subreddit, count, types })
  res.json({ success: true, data: result })
}

const syncModAction = async (req, res) => {
  const payload = {
    eventType: 'onModAction',
    eventId: req.body.eventId || `sync-${Date.now()}`,
    subreddit: req.body.subreddit,
    modAction: req.body.actionType || req.body.action,
    target: req.body.target,
    author: { name: req.body.moderatorName || 'moderator' },
    isModerator: true,
  }
  enqueueRedditEvent({ eventId: payload.eventId, payload })
  res.status(202).json({ success: true, message: 'Moderator action queued for sync', data: payload })
}

module.exports = {
  ingestEvent,
  ingestEventSync,
  install,
  uninstall,
  listInstallations,
  getStatus,
  simulateMock,
  syncModAction,
}
