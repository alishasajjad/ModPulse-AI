const mongoose = require('mongoose')

const subredditInstallationSchema = new mongoose.Schema(
  {
    subreddit: { type: String, required: true, unique: true, index: true },
    subredditId: { type: String, index: true },
    installedBy: { type: String },
    appVersion: { type: String, default: '1.0.0' },
    status: { type: String, enum: ['active', 'paused'], default: 'active' },
    settings: {
      autoAnalyze: { type: Boolean, default: true },
      autoAlertThreshold: { type: Number, default: 55, min: 0, max: 100 },
      monitorComments: { type: Boolean, default: true },
      monitorPosts: { type: Boolean, default: true },
      monitorReports: { type: Boolean, default: true },
      monitorModQueue: { type: Boolean, default: true },
    },
    stats: {
      eventsProcessed: { type: Number, default: 0 },
      lastEventAt: { type: Date },
    },
    installedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
)

module.exports = mongoose.model('SubredditInstallation', subredditInstallationSchema)
