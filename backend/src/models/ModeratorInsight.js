const mongoose = require('mongoose')

const moderatorInsightSchema = new mongoose.Schema(
  {
    insightId: { type: String, unique: true, index: true },
    category: {
      type: String,
      enum: ['summary', 'efficiency', 'threat', 'community', 'workload', 'automation'],
      default: 'summary',
    },
    title: { type: String, required: true },
    content: { type: String, required: true },
    subreddit: { type: String, default: 'all', index: true },
    range: { type: String, enum: ['24h', '7d', '30d'], default: '24h' },
    metrics: { type: mongoose.Schema.Types.Mixed },
    highlights: [{ type: String }],
    recommendations: [{ type: String }],
    generatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
)

const ModeratorInsight = mongoose.model('ModeratorInsight', moderatorInsightSchema)

module.exports = ModeratorInsight
