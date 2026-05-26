const mongoose = require('mongoose')

const ACTION_TYPES = [
  'Remove Content',
  'Warn User',
  'Mute User',
  'Ban User',
  'Enable Slow Mode',
  'Lock Thread',
  'Escalate Threat',
  'Escalate Case',
  'Ignore',
  'Ignore Report',
  'Approve Content',
  'Batch Ban',
  'Enable Auto-Remove',
]

const moderatorActionSchema = new mongoose.Schema(
  {
    actionId: { type: String, unique: true, index: true },
    queueId: { type: String, index: true },
    moderationLogId: { type: mongoose.Schema.Types.ObjectId, ref: 'ModerationLog' },
    moderatorId: { type: String, default: 'modpulse_ai' },
    moderatorName: { type: String, default: 'AI Copilot' },
    actionType: { type: String, enum: ACTION_TYPES, required: true },
    subreddit: { type: String, index: true },
    targetUsername: { type: String },
    executedBy: { type: String, enum: ['moderator', 'copilot_auto', 'copilot_suggested'], default: 'copilot_suggested' },
    aiRecommended: { type: Boolean, default: true },
    confidence: { type: Number, min: 0, max: 1 },
    notes: { type: String },
    success: { type: Boolean, default: true },
    metadata: { type: mongoose.Schema.Types.Mixed },
  },
  { timestamps: true },
)

moderatorActionSchema.index({ createdAt: -1 })
moderatorActionSchema.index({ moderatorId: 1, createdAt: -1 })

const ModeratorAction = mongoose.model('ModeratorAction', moderatorActionSchema)

module.exports = ModeratorAction
