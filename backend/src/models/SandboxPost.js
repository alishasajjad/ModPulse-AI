const mongoose = require('mongoose')

const schema = new mongoose.Schema(
  {
    postId: { type: String, unique: true, index: true },
    subreddit: { type: String, required: true, index: true },
    author: { type: String, required: true },
    title: { type: String, required: true },
    body: { type: String, default: '' },
    comments: [
      {
        commentId: String,
        author: String,
        body: String,
        analysis: { type: mongoose.Schema.Types.Mixed },
        moderationAction: String,
        createdAt: { type: Date, default: Date.now },
      },
    ],
    analysis: { type: mongoose.Schema.Types.Mixed },
  },
  { timestamps: true },
)

schema.index({ subreddit: 1, createdAt: -1 })

module.exports = mongoose.model('SandboxPost', schema)
