const communityActionService = require('../services/communityActionService')

const refresh = async (req, res) => {
  const data = await communityActionService.refreshSentiment({
    subreddit: req.body.subreddit || req.query.subreddit || 'all',
    range: req.body.range || req.query.range || '7d',
    moderatorId: req.body.moderatorId,
  })
  res.json({ success: true, message: 'Sentiment refreshed', data })
}

const snapshot = async (req, res) => {
  const data = await communityActionService.saveSnapshot(req.body)
  res.json({ success: true, message: 'Snapshot saved', data })
}

const compare = async (req, res) => {
  const data = await communityActionService.compareCommunities(req.body)
  res.json({ success: true, data })
}

const exportReport = async (req, res) => {
  const data = await communityActionService.exportReport({
    subreddit: req.query.subreddit || 'all',
    range: req.query.range || '7d',
    format: req.query.format || 'json',
  })

  if (data.format === 'csv') {
    return res.json({ success: true, data })
  }

  res.json({ success: true, data })
}

const recalculate = async (req, res) => {
  const data = await communityActionService.triggerRecalculation(req.body)
  res.json({ success: true, message: 'Recalculation complete', data })
}

module.exports = { refresh, snapshot, compare, exportReport, recalculate }
