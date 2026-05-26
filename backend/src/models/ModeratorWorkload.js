const mongoose = require('mongoose')

const moderatorWorkloadSchema = new mongoose.Schema(
  {
    moderatorId: { type: String, required: true, index: true },
    moderatorName: { type: String, required: true },
    period: { type: String, enum: ['daily', 'weekly'], default: 'daily' },
    periodStart: { type: Date },
    periodEnd: { type: Date },
    actionsCompleted: { type: Number, default: 0 },
    pendingAssigned: { type: Number, default: 0 },
    avgResponseMinutes: { type: Number, default: 0 },
    accuracyRate: { type: Number, min: 0, max: 1, default: 0.95 },
    escalationRate: { type: Number, min: 0, max: 1, default: 0.1 },
    efficiencyScore: { type: Number, min: 0, max: 100 },
    overloaded: { type: Boolean, default: false },
    subreddits: [{ type: String }],
    timeline: [{ hour: String, actions: Number, pending: Number }],
  },
  { timestamps: true },
)

moderatorWorkloadSchema.index({ moderatorId: 1, periodStart: -1 })

const ModeratorWorkload = mongoose.model('ModeratorWorkload', moderatorWorkloadSchema)

module.exports = ModeratorWorkload
