const mongoose = require('mongoose')

const SEVERITIES = ['Low', 'Moderate', 'High', 'Severe', 'Critical']
const ALERT_TYPES = [
  'raid',
  'spam',
  'bot',
  'harassment',
  'mass-report',
  'instability',
  'suspicious',
  'coordinated_attack',
  'toxicity_spike',
]

const threatAlertSchema = new mongoose.Schema(
  {
    alertId: { type: String, unique: true, index: true },
    type: { type: String, enum: ALERT_TYPES, required: true },
    title: { type: String, required: true },
    subreddit: { type: String, required: true, index: true },
    riskScore: { type: Number, min: 0, max: 100, required: true },
    severity: { type: String, enum: SEVERITIES, required: true },
    impact: { type: String, enum: ['low', 'medium', 'high', 'severe'], default: 'medium' },
    explanation: { type: String },
    aiSummary: { type: String },
    recommendations: [{ type: String }],
    status: {
      type: String,
      enum: ['active', 'monitoring', 'resolved', 'escalated'],
      default: 'active',
    },
    isEmergency: { type: Boolean, default: false },
    metadata: { type: mongoose.Schema.Types.Mixed },
    detectedAt: { type: Date, default: Date.now, index: true },
    resolvedAt: { type: Date },
  },
  { timestamps: true },
)

threatAlertSchema.index({ status: 1, detectedAt: -1 })
threatAlertSchema.index({ severity: 1, isEmergency: -1 })
threatAlertSchema.index({ subreddit: 1, status: 1, detectedAt: -1 })
threatAlertSchema.index({ type: 1, severity: 1 })
threatAlertSchema.index({ riskScore: -1 })

const ThreatAlert = mongoose.model('ThreatAlert', threatAlertSchema)

module.exports = ThreatAlert
