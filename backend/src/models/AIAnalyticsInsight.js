const mongoose = require('mongoose')

const aiAnalyticsInsightSchema = new mongoose.Schema(
  {
    insightId: { type: String, unique: true, index: true },
    category: {
      type: String,
      enum: [
        'toxicity',
        'threat',
        'engagement',
        'moderation',
        'growth',
        'performance',
        'workload',
      ],
    },
    title: { type: String, required: true },
    summary: { type: String, required: true },
    subreddit: { type: String, default: 'all', index: true },
    range: { type: String, enum: ['24h', '7d', '30d'], default: '7d' },
    severity: { type: String, enum: ['info', 'low', 'medium', 'high', 'critical'] },
    highlights: [{ type: String }],
    metrics: { type: mongoose.Schema.Types.Mixed },
    generatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
)

const AIAnalyticsInsight = mongoose.model('AIAnalyticsInsight', aiAnalyticsInsightSchema)

module.exports = AIAnalyticsInsight
