const mongoose = require('mongoose')

const raidSimulationEventSchema = new mongoose.Schema(
  {
    tickId: { type: String, required: true },
    type: { type: String, default: 'event' },
    message: { type: String, default: '' },
    threatLevel: { type: Number, min: 0, max: 100 },
    at: { type: Date, default: Date.now },
  },
  { _id: false },
)

const raidSimulationSchema = new mongoose.Schema(
  {
    simulationId: { type: String, unique: true, index: true, required: true },
    subreddit: { type: String, default: 'r/gaming', index: true },
    status: { type: String, enum: ['running', 'stopped', 'completed'], default: 'running' },
    threatLevel: { type: Number, min: 0, max: 100, default: 20 },
    simulatedUsers: { type: Number, default: 0 },
    commentsPerMinute: { type: Number, default: 0 },
    raidId: { type: String, index: true },
    tickCount: { type: Number, default: 0 },
    events: { type: [raidSimulationEventSchema], default: [] },
    recommendations: { type: [String], default: [] },
    startedAt: { type: Date, default: Date.now },
    endedAt: { type: Date },
  },
  { timestamps: true },
)

raidSimulationSchema.index({ status: 1, startedAt: -1 })

module.exports = mongoose.model('RaidSimulation', raidSimulationSchema)
