const mongoose = require('mongoose')

const schema = new mongoose.Schema(
  {
    userId: { type: String, index: true },
    username: { type: String, required: true, index: true },
    subreddit: { type: String, default: 'all', index: true },
    trustScore: { type: Number, min: 0, max: 100, default: 75 },
    banRisk: { type: Number, min: 0, max: 100, default: 10 },
    spamProbability: { type: Number, min: 0, max: 100, default: 5 },
    toxicityHistory: { type: Number, default: 0 },
    previousActions: { type: Number, default: 0 },
    riskTrend: [{ at: Date, score: Number }],
    isHighRisk: { type: Boolean, default: false, index: true },
  },
  { timestamps: true },
)

schema.index({ username: 1, subreddit: 1 }, { unique: true })

module.exports = mongoose.model('UserReputation', schema)
