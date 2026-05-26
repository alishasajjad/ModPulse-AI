const mongoose = require('mongoose')

const activityMetricsSchema = new mongoose.Schema(
  {
    subreddit: { type: String, default: 'all', index: true },
    period: { type: String, enum: ['hourly', 'daily'], default: 'hourly' },
    label: { type: String },
    timestamp: { type: Date, index: true },
    volume: { type: Number, default: 0 },
    moderationActions: { type: Number, default: 0 },
    threatEvents: { type: Number, default: 0 },
    velocity: { type: Number, default: 0 },
    latency: { type: Number },
    uptime: { type: Number },
  },
  { timestamps: true },
)

activityMetricsSchema.index({ subreddit: 1, timestamp: -1 })

const ActivityMetrics = mongoose.model('ActivityMetrics', activityMetricsSchema)

module.exports = ActivityMetrics
