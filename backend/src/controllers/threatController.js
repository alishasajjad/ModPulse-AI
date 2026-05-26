const threatDetectionService = require('../services/threatDetectionService')

const getOverview = async (req, res) => {
  const data = await threatDetectionService.getThreatOverview({
    subreddit: req.query.subreddit || 'all',
    range: req.query.range || '24h',
  })
  res.json({ success: true, data })
}

const getRaids = async (req, res) => {
  const data = await threatDetectionService.getRaids({
    subreddit: req.query.subreddit || 'all',
  })
  res.json({ success: true, data })
}

const getHighRiskUsers = async (req, res) => {
  const limit = parseInt(req.query.limit, 10) || 20
  const data = await threatDetectionService.getHighRiskUsersList({
    subreddit: req.query.subreddit || 'all',
    limit,
  })
  res.json({ success: true, data })
}

const getSuspiciousActivity = async (req, res) => {
  const data = await threatDetectionService.getSuspiciousActivity({
    subreddit: req.query.subreddit || 'all',
    range: req.query.range || '24h',
  })
  res.json({ success: true, data })
}

const getLiveAlerts = async (req, res) => {
  const limit = parseInt(req.query.limit, 10) || 20
  const data = await threatDetectionService.getLiveAlerts({
    subreddit: req.query.subreddit || 'all',
    limit,
    status: req.query.status,
  })
  res.json({ success: true, data })
}

module.exports = {
  getOverview,
  getRaids,
  getHighRiskUsers,
  getSuspiciousActivity,
  getLiveAlerts,
}
