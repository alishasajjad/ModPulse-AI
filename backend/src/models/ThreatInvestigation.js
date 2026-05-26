const mongoose = require('mongoose')

const threatInvestigationSchema = new mongoose.Schema(
  {
    investigationId: { type: String, unique: true, index: true },
    targetUsername: { type: String, required: true, index: true },
    subreddit: { type: String, required: true, index: true },
    status: {
      type: String,
      enum: ['open', 'in_progress', 'closed', 'escalated'],
      default: 'open',
    },
    severity: { type: String, enum: ['Low', 'Moderate', 'High', 'Severe', 'Critical'] },
    moderatorId: { type: String, default: 'mod_1' },
    notes: { type: String },
    findings: { type: String },
    responseTimeMs: { type: Number },
    linkedAlertId: { type: String },
    linkedRaidId: { type: String },
    metadata: { type: mongoose.Schema.Types.Mixed },
    openedAt: { type: Date, default: Date.now },
    closedAt: { type: Date },
  },
  { timestamps: true },
)

threatInvestigationSchema.index({ status: 1, openedAt: -1 })

const ThreatInvestigation = mongoose.model('ThreatInvestigation', threatInvestigationSchema)

module.exports = ThreatInvestigation
