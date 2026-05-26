const mongoose = require('mongoose')

const moderationDecisionSchema = new mongoose.Schema(
  {
    decisionId: { type: String, unique: true, index: true },
    moderationLogId: { type: mongoose.Schema.Types.ObjectId, ref: 'ModerationLog', index: true },
    queueId: { type: String, index: true },
    actionType: { type: String, required: true },
    previousRecommendation: { type: String },
    finalDecision: { type: String, required: true },
    overridden: { type: Boolean, default: false },
    moderatorId: { type: String, default: 'mod_1' },
    moderatorName: { type: String, default: 'Moderator' },
    confidence: { type: Number, min: 0, max: 1 },
    explanation: { type: String },
    notes: { type: String },
    subreddit: { type: String, index: true },
    username: { type: String },
  },
  { timestamps: true },
)

moderationDecisionSchema.index({ createdAt: -1 })

const ModerationDecision = mongoose.model('ModerationDecision', moderationDecisionSchema)

module.exports = ModerationDecision
