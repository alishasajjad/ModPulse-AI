const communityIntelligenceService = require('../services/communityIntelligenceService')

/**
 * GET /api/community/insights
 * Query: subreddit (optional), range (24h|7d|30d)
 */
const getInsights = async (req, res) => {
  const subreddit = req.query.subreddit || 'all'
  const range = req.query.range || '7d'

  const data = await communityIntelligenceService.getCommunityInsights({
    subreddit,
    range,
  })

  res.json({
    success: true,
    data,
  })
}

/**
 * GET /api/community/mood
 * Query: subreddit (optional), range (24h|7d|30d)
 */
const getMood = async (req, res) => {
  const subreddit = req.query.subreddit || 'all'
  const range = req.query.range || '24h'

  const data = await communityIntelligenceService.getCommunityMood({
    subreddit,
    range,
  })

  res.json({
    success: true,
    data,
  })
}

module.exports = {
  getInsights,
  getMood,
}
