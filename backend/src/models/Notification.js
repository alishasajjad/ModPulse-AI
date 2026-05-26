const mongoose = require('mongoose')

const notificationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: {
      type: String,
      enum: [
        'alert',
        'threat',
        'queue',
        'mention',
        'ai_action',
        'assignment',
        'system',
      ],
      default: 'system',
    },
    title: { type: String, required: true },
    message: { type: String },
    link: { type: String },
    severity: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
    read: { type: Boolean, default: false, index: true },
    metadata: { type: mongoose.Schema.Types.Mixed },
  },
  { timestamps: true },
)

notificationSchema.index({ userId: 1, createdAt: -1 })

const Notification = mongoose.model('Notification', notificationSchema)

module.exports = Notification
