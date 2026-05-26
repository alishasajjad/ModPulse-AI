const mongoose = require('mongoose')

const connectedSubredditSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    subreddit: { type: String, required: true, index: true },
    subredditId: { type: String },
    displayName: { type: String },
    iconUrl: { type: String },
    subscriberCount: { type: Number },
    isModerator: { type: Boolean, default: false },
    permissions: [{ type: String }],
    syncEnabled: { type: Boolean, default: true },
    lastSyncAt: { type: Date },
    metadata: { type: mongoose.Schema.Types.Mixed },
  },
  { timestamps: true },
)

connectedSubredditSchema.index({ userId: 1, subreddit: 1 }, { unique: true })

const ConnectedSubreddit = mongoose.model('ConnectedSubreddit', connectedSubredditSchema)

module.exports = ConnectedSubreddit
