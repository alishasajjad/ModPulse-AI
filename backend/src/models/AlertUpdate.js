const mongoose = require('mongoose')

const alertUpdateSchema = new mongoose.Schema(
  {
    updateId: { type: String, unique: true, index: true },
    alertId: { type: String, required: true, index: true },
    action: {
      type: String,
      enum: ['resolve', 'escalate', 'assign', 'suppress', 'reopen', 'note'],
      required: true,
    },
    previousStatus: { type: String },
    newStatus: { type: String },
    moderatorId: { type: String },
    moderatorName: { type: String },
    notes: { type: String },
    metadata: { type: mongoose.Schema.Types.Mixed },
  },
  { timestamps: true },
)

alertUpdateSchema.index({ alertId: 1, createdAt: -1 })

const AlertUpdate = mongoose.model('AlertUpdate', alertUpdateSchema)

module.exports = AlertUpdate
