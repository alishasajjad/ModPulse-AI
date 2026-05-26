const mongoose = require('mongoose')

const schema = new mongoose.Schema(
  {
    userId: { type: String, unique: true, index: true },
    username: { type: String, required: true, index: true },
    subreddit: { type: String, index: true },
    status: { type: String, enum: ['active', 'warned', 'muted', 'banned'], default: 'active' },
    moderationHistory: [
      {
        action: String,
        reason: String,
        at: { type: Date, default: Date.now },
        moderatorId: String,
      },
    ],
  },
  { timestamps: true },
)

module.exports = mongoose.model('SandboxUser', schema)
