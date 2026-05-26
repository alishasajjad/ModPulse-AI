const analyticsService = require('../services/analyticsService')

const getDashboard = async (req, res) => {
  const data = await analyticsService.getDashboard({
    subreddit: req.query.subreddit || 'all',
    range: req.query.range || '7d',
    force: req.query.refresh === 'true',
  })
  res.json({ success: true, data })
}

const getSummary = async (req, res) => {
  const data = await analyticsService.getDashboardSummary({
    subreddit: req.query.subreddit || 'all',
    range: req.query.range || '7d',
  })
  res.json({ success: true, data })
}

const getHeatmaps = async (req, res) => {
  const data = await analyticsService.getHeatmapsEndpoint({
    subreddit: req.query.subreddit || 'all',
    range: req.query.range || '7d',
  })
  res.json({ success: true, data })
}

const getTrends = async (req, res) => {
  const data = await analyticsService.getTrends({
    subreddit: req.query.subreddit || 'all',
    range: req.query.range || '7d',
  })
  res.json({ success: true, data })
}

const getModerators = async (req, res) => {
  const data = await analyticsService.getModerators({
    subreddit: req.query.subreddit || 'all',
    range: req.query.range || '7d',
  })
  res.json({ success: true, data })
}

const getCommunityGrowth = async (req, res) => {
  const data = await analyticsService.getCommunityGrowth({
    subreddit: req.query.subreddit || 'all',
  })
  res.json({ success: true, data })
}

const getActivity = async (req, res) => {
  const data = await analyticsService.getActivity({
    subreddit: req.query.subreddit || 'all',
    range: req.query.range || '24h',
  })
  res.json({ success: true, data })
}

const getAIInsights = async (req, res) => {
  const data = await analyticsService.getAIInsights({
    subreddit: req.query.subreddit || 'all',
    range: req.query.range || '7d',
  })
  res.json({ success: true, data })
}

const getPerformance = async (req, res) => {
  const data = await analyticsService.getPerformance({
    subreddit: req.query.subreddit || 'all',
    range: req.query.range || '7d',
  })
  res.json({ success: true, data })
}

module.exports = {
  getDashboard,
  getSummary,
  getHeatmaps,
  getTrends,
  getModerators,
  getCommunityGrowth,
  getActivity,
  getAIInsights,
  getPerformance,
}
