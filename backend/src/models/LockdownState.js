const mongoose = require('mongoose')

const schema = new mongoose.Schema(
  {
    stateId: { type: String, unique: true, default: 'global' },
    subreddit: { type: String, default: 'all', index: true },
    active: { type: Boolean, default: false, index: true },
    freezePosting: { type: Boolean, default: false },
    slowMode: { type: Boolean, default: false },
    subredditLocked: { type: Boolean, default: false },
    massMuteActive: { type: Boolean, default: false },
    message: { type: String },
    activatedBy: { type: String },
    activatedAt: { type: Date },
  },
  { timestamps: true },
)

module.exports = mongoose.model('LockdownState', schema)
