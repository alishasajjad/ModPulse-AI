const mongoose = require('mongoose')

const RECOMMENDED_ACTIONS = ['Remove', 'Warn', 'Mute', 'Ignore', 'Safe']
const SENTIMENTS = ['positive', 'neutral', 'negative']

/** Sources for moderation pipeline entries (legacy + OS features) */
const MODERATION_SOURCES = [
  'api',
  'reddit',
  'devvit',
  'mock',
  'sandbox',
  'appeal',
  'copilot',
  'simulation',
  'automation',
  'realtime',
]

const moderationLogSchema = new mongoose.Schema(
  {
    commentText: {
      type: String,
      required: [true, 'commentText is required'],
      trim: true,
      maxlength: 10000,
    },
    toxicityScore: {
      type: Number,
      required: true,
      min: 0,
      max: 1,
    },
    spamProbability: {
      type: Number,
      required: true,
      min: 0,
      max: 1,
    },
    aggressionLevel: {
      type: Number,
      required: true,
      min: 0,
      max: 1,
    },
    sentiment: {
      type: String,
      enum: SENTIMENTS,
      required: true,
    },
    riskScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    recommendedAction: {
      type: String,
      enum: RECOMMENDED_ACTIONS,
      required: true,
    },
    analysisProvider: {
      type: String,
      default: 'heuristic',
    },
    subreddit: {
      type: String,
      trim: true,
      default: 'r/platform',
      index: true,
    },
    username: {
      type: String,
      trim: true,
      default: null,
    },
    redditCommentId: { type: String, index: true, sparse: true },
    redditPostId: { type: String, index: true, sparse: true },
    redditEventId: { type: String, index: true, sparse: true },
    source: {
      type: String,
      default: 'api',
      enum: MODERATION_SOURCES,
    },
  },
  {
    timestamps: true,
  },
)

moderationLogSchema.index({ createdAt: -1 })
moderationLogSchema.index({ recommendedAction: 1 })
moderationLogSchema.index({ riskScore: -1 })
moderationLogSchema.index({ subreddit: 1, createdAt: -1 })

const ModerationLog = mongoose.model('ModerationLog', moderationLogSchema)
ModerationLog.MODERATION_SOURCES = MODERATION_SOURCES

module.exports = ModerationLog
