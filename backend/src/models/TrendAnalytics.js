const mongoose = require('mongoose')

const trendAnalyticsSchema = new mongoose.Schema(
  {
    subreddit: { type: String, default: 'all', index: true },
    metricType: {
      type: String,
      enum: ['toxicity', 'spam', 'threat', 'engagement', 'moderation', 'growth'],
      required: true,
    },
    range: { type: String, enum: ['24h', '7d', '30d'], default: '7d' },
    periodLabel: { type: String },
    value: { type: Number },
    previousValue: { type: Number },
    changePercent: { type: Number },
    direction: { type: String, enum: ['up', 'down', 'stable'] },
    forecast: [{ type: Number }],
    timestamp: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true },
)

trendAnalyticsSchema.index({ metricType: 1, subreddit: 1, timestamp: -1 })

const TrendAnalytics = mongoose.model('TrendAnalytics', trendAnalyticsSchema)

module.exports = TrendAnalytics
