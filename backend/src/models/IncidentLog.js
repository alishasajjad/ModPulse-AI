const mongoose = require('mongoose')

const incidentLogSchema = new mongoose.Schema(
  {
    incidentId: { type: String, unique: true, index: true },
    alertId: { type: String, index: true },
    title: { type: String, required: true },
    subreddit: { type: String, required: true, index: true },
    severity: { type: String },
    status: {
      type: String,
      enum: ['open', 'investigating', 'mitigated', 'resolved', 'false_positive'],
      default: 'open',
    },
    timeline: [
      {
        at: { type: Date, default: Date.now },
        action: String,
        actorId: String,
        actorName: String,
        detail: String,
      },
    ],
    assignedModerator: { type: String },
    metadata: { type: mongoose.Schema.Types.Mixed },
    resolvedAt: { type: Date },
  },
  { timestamps: true },
)

incidentLogSchema.index({ status: 1, createdAt: -1 })

const IncidentLog = mongoose.model('IncidentLog', incidentLogSchema)

module.exports = IncidentLog
