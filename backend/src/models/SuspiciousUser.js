const mongoose = require('mongoose')

const suspiciousUserSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    username: { type: String, required: true, index: true },
    classification: {
      type: String,
      enum: [
        'Raid Organizer',
        'Raid Participant',
        'Spam Bot',
        'Harassment Actor',
        'Vote Manipulator',
        'Suspicious Account',
        'Repeat Offender',
      ],
      required: true,
    },
    riskScore: { type: Number, min: 0, max: 100, required: true },
    severity: { type: String, enum: ['Low', 'Moderate', 'High', 'Severe', 'Critical'] },
    communities: [{ type: String }],
    pattern: { type: String },
    behaviorFlags: [{ type: String }],
    activityCount: { type: Number, default: 0 },
    avgToxicity: { type: Number, min: 0, max: 1 },
    avgSpam: { type: Number, min: 0, max: 1 },
    recommendedAction: { type: String },
    trend: { type: String, enum: ['up', 'down', 'stable'], default: 'stable' },
    lastActivityAt: { type: Date, default: Date.now },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
)

suspiciousUserSchema.index({ riskScore: -1 })
suspiciousUserSchema.index({ isActive: 1, lastActivityAt: -1 })

const SuspiciousUser = mongoose.model('SuspiciousUser', suspiciousUserSchema)

module.exports = SuspiciousUser
