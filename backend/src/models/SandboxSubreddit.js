const mongoose = require('mongoose')

const schema = new mongoose.Schema(
  {
    sandboxId: { type: String, unique: true, index: true },
    name: { type: String, required: true, index: true },
    description: { type: String, default: '' },
    memberCount: { type: Number, default: 0 },
    isLocked: { type: Boolean, default: false },
    slowMode: { type: Boolean, default: false },
  },
  { timestamps: true },
)

module.exports = mongoose.model('SandboxSubreddit', schema)
