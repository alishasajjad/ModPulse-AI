const mongoose = require('mongoose')

const communityGrowthSchema = new mongoose.Schema(
  {
    subreddit: { type: String, default: 'all', index: true },
    month: { type: String },
    users: { type: Number },
    engagement: { type: Number },
    growthRate: { type: Number },
    contributors: { type: Number },
    timestamp: { type: Date, index: true },
  },
  { timestamps: true },
)

communityGrowthSchema.index({ subreddit: 1, month: 1 })

const CommunityGrowth = mongoose.model('CommunityGrowth', communityGrowthSchema)

module.exports = CommunityGrowth
