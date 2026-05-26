const mongoose = require('mongoose')

const interventionLogSchema = new mongoose.Schema(
  {
    interventionId: { type: String, unique: true, index: true },
    queueId: { type: String, index: true },
    subreddit: { type: String, index: true },
    interventionType: {
      type: String,
      enum: [
        'auto_remove',
        'auto_warn',
        'slow_mode',
        'thread_lock',
        'escalation',
        'batch_action',
        'alert',
      ],
      required: true,
    },
    recommendedAction: { type: String },
    executedAction: { type: String },
    triggerReason: { type: String },
    aiSummary: { type: String },
    confidence: { type: Number, min: 0, max: 1 },
    severity: { type: String },
    autoExecuted: { type: Boolean, default: false },
    success: { type: Boolean, default: true },
    metadata: { type: mongoose.Schema.Types.Mixed },
  },
  { timestamps: true },
)

interventionLogSchema.index({ createdAt: -1 })

const AIInterventionLog = mongoose.model('AIInterventionLog', interventionLogSchema)

module.exports = AIInterventionLog
