const mongoose = require('mongoose')

const threatActivityTimelineSchema = new mongoose.Schema(
  {
    subreddit: { type: String, default: 'all', index: true },
    eventType: {
      type: String,
      enum: [
        'raid',
        'spam',
        'toxicity_spike',
        'harassment',
        'bot_activity',
        'vote_manipulation',
        'comment_burst',
        'mass_report',
        'abuse_pattern',
      ],
      required: true,
    },
    label: { type: String },
    timestamp: { type: Date, default: Date.now, index: true },
    value: { type: Number, default: 0 },
    severity: { type: String },
    count: { type: Number, default: 0 },
    metadata: { type: mongoose.Schema.Types.Mixed },
  },
  { timestamps: true },
)

threatActivityTimelineSchema.index({ subreddit: 1, timestamp: -1 })
threatActivityTimelineSchema.index({ eventType: 1, timestamp: -1 })

const ThreatActivityTimeline = mongoose.model(
  'ThreatActivityTimeline',
  threatActivityTimelineSchema,
)

module.exports = ThreatActivityTimeline
