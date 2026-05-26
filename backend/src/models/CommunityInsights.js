const mongoose = require('mongoose')

const communityInsightsSchema = new mongoose.Schema(
  {
    subreddit: { type: String, default: 'all', index: true },
    range: { type: String, enum: ['24h', '7d', '30d'], default: '7d' },
    overallSentimentScore: { type: Number, min: 0, max: 100 },
    sentimentLabel: { type: String, enum: ['positive', 'neutral', 'negative', 'mixed'] },
    toxicityTrend: {
      direction: { type: String, enum: ['up', 'down', 'stable'] },
      changePercent: { type: Number },
      currentAvg: { type: Number },
      previousAvg: { type: Number },
    },
    engagementQuality: {
      score: { type: Number },
      healthyRatio: { type: Number },
      toxicRatio: { type: Number },
      constructiveRatio: { type: Number },
    },
    heatedDiscussionCount: { type: Number, default: 0 },
    spamActivityPercent: { type: Number, default: 0 },
    highRiskUsersCount: { type: Number, default: 0 },
    communityHealthScore: { type: Number, min: 0, max: 100 },
    stabilityScore: { type: Number, min: 0, max: 100 },
    currentMood: { type: String },
    moodSeverity: { type: String },
    aiSummary: { type: String },
    stabilityInsights: [{ type: String }],
    recommendations: [{ type: String }],
    charts: {
      sentimentTimeline: [{ type: mongoose.Schema.Types.Mixed }],
      toxicityTimeline: [{ type: mongoose.Schema.Types.Mixed }],
      engagementTimeline: [{ type: mongoose.Schema.Types.Mixed }],
      moodBreakdown: { type: mongoose.Schema.Types.Mixed },
      subredditComparison: [{ type: mongoose.Schema.Types.Mixed }],
      activityHeatmap: [{ type: mongoose.Schema.Types.Mixed }],
    },
    metadata: {
      logsAnalyzed: { type: Number },
      statsRecords: { type: Number },
      generatedAt: { type: Date, default: Date.now },
    },
  },
  { timestamps: true },
)

communityInsightsSchema.index({ subreddit: 1, range: 1, createdAt: -1 })

const CommunityInsights = mongoose.model('CommunityInsights', communityInsightsSchema)

module.exports = CommunityInsights
