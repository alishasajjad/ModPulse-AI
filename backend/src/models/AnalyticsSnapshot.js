const mongoose = require('mongoose')

const analyticsSnapshotSchema = new mongoose.Schema(
  {
    snapshotId: { type: String, unique: true, index: true },
    subreddit: { type: String, default: 'all', index: true },
    range: { type: String, enum: ['24h', '7d', '30d'], default: '7d' },
    metrics: { type: mongoose.Schema.Types.Mixed },
    charts: { type: mongoose.Schema.Types.Mixed },
    comparativeInsights: { type: mongoose.Schema.Types.Mixed },
    realTime: { type: mongoose.Schema.Types.Mixed },
    summary: { type: String },
    metadata: {
      logsAnalyzed: Number,
      alertsAnalyzed: Number,
      generatedAt: { type: Date, default: Date.now },
    },
  },
  { timestamps: true },
)

analyticsSnapshotSchema.index({ subreddit: 1, range: 1, createdAt: -1 })

const AnalyticsSnapshot = mongoose.model('AnalyticsSnapshot', analyticsSnapshotSchema)

module.exports = AnalyticsSnapshot
