const mongoose = require('mongoose')

const redditEventSchema = new mongoose.Schema(
  {
    eventId: { type: String, required: true, unique: true, index: true },
    eventType: { type: String, required: true, index: true },
    subreddit: { type: String, required: true, index: true },
    contentKind: { type: String },
    status: {
      type: String,
      enum: ['queued', 'processing', 'completed', 'failed', 'duplicate', 'skipped'],
      default: 'queued',
    },
    riskScore: { type: Number },
    threatLevel: { type: Number },
    moderationLogId: { type: mongoose.Schema.Types.ObjectId, ref: 'ModerationLog' },
    result: { type: mongoose.Schema.Types.Mixed },
    errorMessage: { type: String },
    attempts: { type: Number, default: 0 },
    payloadHash: { type: String, index: true },
    processedAt: { type: Date },
  },
  { timestamps: true },
)

redditEventSchema.index({ subreddit: 1, createdAt: -1 })
redditEventSchema.index({ status: 1, createdAt: 1 })

module.exports = mongoose.model('RedditEvent', redditEventSchema)
