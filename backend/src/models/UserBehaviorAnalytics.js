const mongoose = require('mongoose')

const userBehaviorAnalyticsSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    username: { type: String, trim: true },
    subreddit: { type: String, required: true, index: true },
    behaviorType: {
      type: String,
      enum: [
        'constructive',
        'lurker',
        'debate',
        'toxic_repeat',
        'spam_bot',
        'new_user_surge',
        'high_risk',
      ],
      required: true,
    },
    riskLevel: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'low',
    },
    activityCount: { type: Number, default: 0 },
    avgToxicity: { type: Number, min: 0, max: 1, default: 0 },
    avgSpam: { type: Number, min: 0, max: 1, default: 0 },
    avgAggression: { type: Number, min: 0, max: 1, default: 0 },
    violationCount: { type: Number, default: 0 },
    trend: { type: String, enum: ['up', 'down', 'stable'], default: 'stable' },
    lastActivityAt: { type: Date },
    recommendedAction: { type: String },
    anomalyFlags: [{ type: String }],
  },
  { timestamps: true },
)

userBehaviorAnalyticsSchema.index({ subreddit: 1, riskLevel: 1 })
userBehaviorAnalyticsSchema.index({ behaviorType: 1 })

const UserBehaviorAnalytics = mongoose.model(
  'UserBehaviorAnalytics',
  userBehaviorAnalyticsSchema,
)

module.exports = UserBehaviorAnalytics
