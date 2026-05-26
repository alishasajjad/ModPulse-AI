const mongoose = require('mongoose')

const communityStatsSchema = new mongoose.Schema(
  {
    subreddit: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    period: {
      type: String,
      enum: ['hourly', 'daily', 'weekly'],
      default: 'daily',
    },
    periodStart: { type: Date, required: true, index: true },
    periodEnd: { type: Date, required: true },
    totalPosts: { type: Number, default: 0 },
    totalComments: { type: Number, default: 0 },
    moderationActions: { type: Number, default: 0 },
    avgToxicity: { type: Number, min: 0, max: 1, default: 0 },
    avgSpam: { type: Number, min: 0, max: 1, default: 0 },
    avgAggression: { type: Number, min: 0, max: 1, default: 0 },
    avgRiskScore: { type: Number, min: 0, max: 100, default: 0 },
    positiveSentimentRatio: { type: Number, min: 0, max: 1, default: 0 },
    negativeSentimentRatio: { type: Number, min: 0, max: 1, default: 0 },
    heatedDiscussions: { type: Number, default: 0 },
    spamFlags: { type: Number, default: 0 },
    highRiskEvents: { type: Number, default: 0 },
    engagementScore: { type: Number, min: 0, max: 100, default: 0 },
    healthScore: { type: Number, min: 0, max: 100, default: 0 },
    stabilityScore: { type: Number, min: 0, max: 100, default: 0 },
  },
  { timestamps: true },
)

communityStatsSchema.index({ subreddit: 1, periodStart: -1 })

const CommunityStats = mongoose.model('CommunityStats', communityStatsSchema)

module.exports = CommunityStats
