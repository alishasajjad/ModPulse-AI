const mongoose = require('mongoose')

const raidDetectionLogSchema = new mongoose.Schema(
  {
    raidId: { type: String, unique: true, index: true },
    subreddit: { type: String, required: true, index: true },
    status: {
      type: String,
      enum: ['active', 'contained', 'blocked', 'resolved'],
      default: 'active',
    },
    severity: { type: String, enum: ['Low', 'Moderate', 'High', 'Severe', 'Critical'] },
    riskScore: { type: Number, min: 0, max: 100 },
    participantCount: { type: Number, default: 0 },
    newAccountRatio: { type: Number, min: 0, max: 1 },
    peakIncomingRate: { type: Number, default: 0 },
    blockedRatio: { type: Number, min: 0, max: 1, default: 0.85 },
    durationMinutes: { type: Number, default: 0 },
    patternTemplate: { type: String },
    trafficSeries: [{ time: String, incoming: Number, blocked: Number }],
    heatmap: [{ zone: String, intensity: Number }],
    flowNodes: [{ id: String, label: String, x: Number }],
    recommendations: [{ type: String }],
    metadata: { type: mongoose.Schema.Types.Mixed },
    isEmergency: { type: Boolean, default: false },
    startedAt: { type: Date, default: Date.now },
    endedAt: { type: Date },
  },
  { timestamps: true },
)

raidDetectionLogSchema.index({ status: 1, startedAt: -1 })

const RaidDetectionLog = mongoose.model('RaidDetectionLog', raidDetectionLogSchema)

module.exports = RaidDetectionLog
