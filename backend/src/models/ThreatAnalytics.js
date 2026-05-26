const mongoose = require('mongoose')

const threatAnalyticsSchema = new mongoose.Schema(
  {
    subreddit: { type: String, default: 'all', index: true },
    range: { type: String, enum: ['24h', '7d', '30d'], default: '24h' },
    threatLevel: { type: Number, min: 0, max: 100 },
    overallSeverity: { type: String },
    activeRaidAttempts: { type: Number, default: 0 },
    coordinatedSpamCampaigns: { type: Number, default: 0 },
    suspiciousUsersCount: { type: Number, default: 0 },
    abusePatternMatches: { type: Number, default: 0 },
    highRiskCommunities: { type: Number, default: 0 },
    liveIncidentCount: { type: Number, default: 0 },
    aiThreatAccuracy: { type: Number, default: 96 },
    radarData: [{ subject: String, value: Number, fullMark: Number }],
    threatMapZones: [{ name: String, threats: Number, x: Number, y: Number }],
    stability: { type: mongoose.Schema.Types.Mixed },
    aiSummary: { type: String },
    metadata: {
      logsAnalyzed: Number,
      alertsGenerated: Number,
      generatedAt: Date,
    },
  },
  { timestamps: true },
)

threatAnalyticsSchema.index({ subreddit: 1, range: 1, createdAt: -1 })

const ThreatAnalytics = mongoose.model('ThreatAnalytics', threatAnalyticsSchema)

module.exports = ThreatAnalytics
