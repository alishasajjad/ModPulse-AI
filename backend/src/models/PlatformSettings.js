const mongoose = require('mongoose')

const platformSettingsSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', unique: true, index: true },
    organizationId: { type: String, index: true },
    ai: {
      toxicityThreshold: { type: Number, default: 0.85, min: 0, max: 1 },
      spamThreshold: { type: Number, default: 0.75, min: 0, max: 1 },
      autoRemoveEnabled: { type: Boolean, default: false },
      autoRemoveMinConfidence: { type: Number, default: 0.92 },
      autoLockThreads: { type: Boolean, default: false },
      humanApprovalQueue: { type: Boolean, default: true },
      scheduledScanIntervalMinutes: { type: Number, default: 15 },
    },
    alerts: {
      criticalThreshold: { type: Number, default: 90 },
      emailEnabled: { type: Boolean, default: true },
      pushEnabled: { type: Boolean, default: true },
    },
    webhooks: [{ url: String, events: [String], secret: String, enabled: { type: Boolean, default: true } }],
    subredditConfigs: [
      {
        subreddit: String,
        autoSync: { type: Boolean, default: true },
        toxicityThreshold: Number,
        enabled: { type: Boolean, default: true },
      },
    ],
  },
  { timestamps: true },
)

const PlatformSettings = mongoose.model('PlatformSettings', platformSettingsSchema)

module.exports = PlatformSettings
