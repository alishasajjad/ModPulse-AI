const CommunityGrowth = require('../models/CommunityGrowth')

const getCommunityGrowthAnalytics = async (subreddit) => {
  const query = subreddit && subreddit !== 'all' ? { subreddit } : {}
  const stored = await CommunityGrowth.find(query).sort({ timestamp: 1 }).lean()

  const communityGrowth = stored.length
    ? stored.map((g) => ({ month: g.month, users: g.users, engagement: g.engagement }))
    : [
        { month: 'Jan', users: 124000, engagement: 4.2 },
        { month: 'Feb', users: 128000, engagement: 4.4 },
        { month: 'Mar', users: 132000, engagement: 4.5 },
        { month: 'Apr', users: 138000, engagement: 4.6 },
        { month: 'May', users: 145000, engagement: 4.8 },
      ]

  const participationFunnel = [
    { stage: 'Visitors', value: 450000 },
    { stage: 'Registered', value: communityGrowth[communityGrowth.length - 1]?.users || 145000 },
    { stage: 'Active', value: 42000 },
    { stage: 'Contributors', value: 12400 },
    { stage: 'Power Users', value: 890 },
  ]

  const toxicityByCommunity = [
    { community: 'r/science', before: 12, after: 8 },
    { community: 'r/technology', before: 18, after: 12 },
    { community: 'r/gaming', before: 28, after: 18 },
    { community: 'r/worldnews', before: 32, after: 22 },
    { community: 'r/politics', before: 38, after: 26 },
  ]

  return {
    subreddit,
    communityGrowth,
    participationFunnel,
    toxicityByCommunity,
    userActivityIntelligence: {
      activeUsers: participationFunnel[2].value,
      contributors: participationFunnel[3].value,
      growthRate: 5.2,
    },
    charts: {
      communityGrowth,
      participationFunnel,
      toxicityByCommunity,
    },
  }
}

module.exports = { getCommunityGrowthAnalytics }
