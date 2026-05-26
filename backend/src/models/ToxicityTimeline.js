const mongoose = require('mongoose')

const toxicityTimelineSchema = new mongoose.Schema(
  {
    subreddit: { type: String, default: 'all', index: true },
    periodLabel: { type: String },
    timestamp: { type: Date, index: true },
    toxicity: { type: Number },
    afterMod: { type: Number },
    spam: { type: Number },
    risk: { type: Number },
    intensity: { type: Number },
    heatmapCell: { day: String, hour: String },
  },
  { timestamps: true },
)

toxicityTimelineSchema.index({ subreddit: 1, timestamp: -1 })

const ToxicityTimeline = mongoose.model('ToxicityTimeline', toxicityTimelineSchema)

module.exports = ToxicityTimeline
