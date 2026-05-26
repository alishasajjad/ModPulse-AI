const analyticsActionService = require('../services/analyticsActionService')

const snapshot = async (req, res) => {
  const data = await analyticsActionService.createSnapshot({
    subreddit: req.body.subreddit || 'all',
    range: req.body.range || '7d',
    moderatorId: req.body.moderatorId,
  })
  res.json({ success: true, message: 'Analytics snapshot created', data })
}

const refresh = async (req, res) => {
  const data = await analyticsActionService.refreshCache({
    subreddit: req.body.subreddit || req.query.subreddit || 'all',
    range: req.body.range || req.query.range || '7d',
  })
  res.json({ success: true, message: 'Analytics cache refreshed', data })
}

const exportReport = async (req, res) => {
  const data = await analyticsActionService.exportReport({
    subreddit: req.query.subreddit || 'all',
    range: req.query.range || '7d',
    format: req.query.format || 'csv',
  })

  if (data.format === 'csv') {
    return res.json({ success: true, data })
  }

  res.json({ success: true, data })
}

module.exports = { snapshot, refresh, exportReport }
