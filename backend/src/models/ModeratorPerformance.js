const mongoose = require('mongoose')

const moderatorPerformanceSchema = new mongoose.Schema(
  {
    moderatorId: { type: String, required: true, index: true },
    moderatorName: { type: String, required: true },
    period: { type: String, enum: ['daily', 'weekly', 'monthly'], default: 'weekly' },
    periodStart: { type: Date },
    actions: { type: Number, default: 0 },
    responseMin: { type: Number, default: 0 },
    efficiency: { type: Number, min: 0, max: 100 },
    accuracyRate: { type: Number, min: 0, max: 1 },
    subreddits: [{ type: String }],
  },
  { timestamps: true },
)

moderatorPerformanceSchema.index({ period: 1, efficiency: -1 })

const ModeratorPerformance = mongoose.model('ModeratorPerformance', moderatorPerformanceSchema)

module.exports = ModeratorPerformance
