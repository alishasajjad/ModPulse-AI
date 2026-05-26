const mongoose = require('mongoose')

const schema = new mongoose.Schema(
  {
    appealId: { type: String, unique: true, index: true },
    username: { type: String, required: true, index: true },
    subreddit: { type: String, index: true },
    contentRef: { type: String },
    originalDecision: { type: String },
    appealReason: { type: String },
    status: {
      type: String,
      enum: ['pending', 'ai_reviewed', 'approved', 'rejected'],
      default: 'pending',
      index: true,
    },
    aiReanalysis: { type: mongoose.Schema.Types.Mixed },
    moderatorDecision: { type: String },
    moderatorId: { type: String },
    resolvedAt: { type: Date },
  },
  { timestamps: true },
)

schema.index({ status: 1, createdAt: -1 })

module.exports = mongoose.model('Appeal', schema)
