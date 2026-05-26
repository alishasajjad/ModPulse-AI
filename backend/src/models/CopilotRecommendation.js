const mongoose = require('mongoose')

const recommendationSchema = new mongoose.Schema(
  {
    recommendationId: { type: String, unique: true, index: true },
    type: {
      type: String,
      enum: ['escalation', 'automation', 'warning', 'efficiency', 'intervention', 'workload'],
      required: true,
    },
    title: { type: String, required: true },
    body: { type: String, required: true },
    action: { type: String, required: true },
    risk: { type: String, enum: ['critical', 'high', 'medium', 'low'], default: 'medium' },
    subreddit: { type: String, index: true },
    priorityScore: { type: Number, min: 0, max: 100, default: 50 },
    confidence: { type: Number, min: 0, max: 1 },
    status: { type: String, enum: ['active', 'applied', 'dismissed', 'expired'], default: 'active' },
    autoEligible: { type: Boolean, default: false },
    expiresAt: { type: Date },
    metadata: { type: mongoose.Schema.Types.Mixed },
  },
  { timestamps: true },
)

recommendationSchema.index({ status: 1, priorityScore: -1 })

const CopilotRecommendation = mongoose.model('CopilotRecommendation', recommendationSchema)

module.exports = CopilotRecommendation
