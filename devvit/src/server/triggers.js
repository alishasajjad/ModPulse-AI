const modpulse = require('./modpulseClient')
const { mapTriggerToEvent } = require('./redditMapper')

const ok = (res, extra = {}) => res.status(200).json({ status: 'ok', ...extra })

const handleInstall = async (req, res, triggerName) => {
  const body = req.body || {}
  const subredditName =
    body.subreddit?.name || body.subreddit?.displayName || body.subredditName || 'modpulse_dev'

  await modpulse.installSubreddit({
    subreddit: subredditName,
    subredditId: body.subreddit?.id,
    installedBy: body.installer?.name || body.installer?.username,
    settings: {
      autoAnalyze: true,
      autoAlertThreshold: 55,
      monitorComments: true,
      monitorPosts: true,
      monitorReports: true,
      monitorModQueue: true,
    },
  })

  return ok(res, { installed: subredditName, trigger: triggerName })
}

const forwardToModPulse = async (req, res, triggerName) => {
  const payload = mapTriggerToEvent(triggerName, req.body || {})

  if (!payload.subreddit && !payload.subredditName) {
    console.warn(`[ModPulse] Missing subreddit in ${triggerName}`)
  }

  const result = await modpulse.ingestEvent(payload)
  return ok(res, { forwarded: true, eventId: payload.eventId, modpulse: result?.data })
}

const registerTriggers = (app) => {
  app.post('/internal/triggers/app-install', async (req, res) => {
    try {
      return await handleInstall(req, res, 'onAppInstall')
    } catch (e) {
      console.error('[ModPulse] app-install', e.message)
      return res.status(500).json({ status: 'error', message: e.message })
    }
  })

  app.post('/internal/triggers/app-upgrade', async (req, res) => {
    try {
      return await handleInstall(req, res, 'onAppUpgrade')
    } catch (e) {
      return res.status(500).json({ status: 'error', message: e.message })
    }
  })

  const redditEvents = [
    ['comment-create', 'onCommentCreate'],
    ['comment-submit', 'onCommentSubmit'],
    ['comment-report', 'onCommentReport'],
    ['comment-update', 'onCommentUpdate'],
    ['post-create', 'onPostCreate'],
    ['post-submit', 'onPostSubmit'],
    ['post-report', 'onPostReport'],
    ['mod-action', 'onModAction'],
    ['automod-comment', 'onAutomoderatorFilterComment'],
    ['automod-post', 'onAutomoderatorFilterPost'],
  ]

  for (const [path, triggerName] of redditEvents) {
    app.post(`/internal/triggers/${path}`, async (req, res) => {
      try {
        return await forwardToModPulse(req, res, triggerName)
      } catch (e) {
        console.error(`[ModPulse] ${triggerName}`, e.message)
        return res.status(200).json({ status: 'deferred', message: e.message })
      }
    })
  }

  app.post('/internal/menu/open-dashboard', async (req, res) => {
    const { dashboardUrl } = modpulse.getConfig()
    const sub = req.body?.subreddit?.name || req.body?.subredditName || 'all'
    return ok(res, {
      navigateTo: `${dashboardUrl}?subreddit=r/${sub}`,
      message: 'Open ModPulse dashboard in browser',
    })
  })

  app.post('/internal/menu/analyze-content', async (req, res) => {
    try {
      const body = req.body || {}
      const triggerName = body.comment ? 'onCommentCreate' : 'onPostSubmit'
      return await forwardToModPulse(req, res, triggerName)
    } catch (e) {
      return res.status(500).json({ status: 'error', message: e.message })
    }
  })

  app.post('/internal/scheduler/activity-scan', async (req, res) => {
    try {
      const sub = req.body?.data?.subreddit || req.body?.subreddit?.name
      if (sub) {
        await modpulse.ingestEvent({
          eventType: 'activity.spike.scan',
          subreddit: { name: sub },
          eventId: `scan-${Date.now()}`,
        })
      }
      return ok(res, { scanned: true })
    } catch (e) {
      return ok(res, { scanned: false, error: e.message })
    }
  })

  app.post('/internal/scheduler/queue-drain', async (req, res) => {
    try {
      const status = await modpulse.getStatus()
      return ok(res, { queue: status?.data?.queue })
    } catch (e) {
      return ok(res, { heartbeat: true })
    }
  })
}

module.exports = { registerTriggers }
