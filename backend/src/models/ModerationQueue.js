const mongoose = require('mongoose')

const QUEUE_STATUS = ['pending', 'in_review', 'escalated', 'resolved', 'auto_handled']
const RISK_LEVELS = ['critical', 'high', 'medium', 'low']

const moderationQueueSchema = new mongoose.Schema(
  {
    queueId: { type: String, unique: true, index: true },
    moderationLogId: { type: mongoose.Schema.Types.ObjectId, ref: 'ModerationLog' },
    username: { type: String, required: true },
    subreddit: { type: String, required: true, index: true },
    content: { type: String, required: true },
    toxicKeywords: [{ type: String }],
    toxicityScore: { type: Number, min: 0, max: 1 },
    spamProbability: { type: Number, min: 0, max: 1 },
    aggressionLevel: { type: Number, min: 0, max: 1 },
    riskScore: { type: Number, min: 0, max: 100 },
    aiConfidence: { type: Number, min: 0, max: 1 },
    priorityScore: { type: Number, min: 0, max: 100, index: true },
    risk: { type: String, enum: RISK_LEVELS },
    status: { type: String, enum: QUEUE_STATUS, default: 'pending', index: true },
    reportCount: { type: Number, default: 1 },
    reportReasons: [{ type: String }],
    aiExplanation: { type: String },
    suggestedAction: { type: String },
    assignedModerator: { type: String },
    threatLinked: { type: Boolean, default: false },
    threatAlertId: { type: String },
    isEscalated: { type: Boolean, default: false },
    resolvedAt: { type: Date },
  },
  { timestamps: true },
)

moderationQueueSchema.index({ status: 1, priorityScore: -1 })
moderationQueueSchema.index({ subreddit: 1, status: 1 })

const ModerationQueue = mongoose.model('ModerationQueue', moderationQueueSchema)

module.exports = ModerationQueue
