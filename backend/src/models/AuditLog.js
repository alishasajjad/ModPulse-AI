const mongoose = require('mongoose')

/** All entity types used across core + OS moderation features */
const AUDIT_ENTITY_TYPES = [
  'moderation',
  'alert',
  'threat',
  'queue',
  'analytics',
  'community',
  'raid',
  'user',
  'copilot_chat',
  'sandbox',
  'sandbox_user',
  'appeal',
  'lockdown',
  'raid_simulation',
  'reputation_update',
  'simulation',
  'automation',
]

const auditLogSchema = new mongoose.Schema(
  {
    auditId: { type: String, unique: true, index: true },
    entityType: {
      type: String,
      enum: AUDIT_ENTITY_TYPES,
      required: true,
      index: true,
    },
    entityId: { type: String, index: true },
    action: { type: String, required: true, index: true },
    actorId: { type: String, default: 'mod_1' },
    actorName: { type: String, default: 'Moderator' },
    subreddit: { type: String, index: true },
    success: { type: Boolean, default: true },
    message: { type: String },
    metadata: { type: mongoose.Schema.Types.Mixed },
  },
  { timestamps: true },
)

auditLogSchema.index({ createdAt: -1 })

const AuditLog = mongoose.model('AuditLog', auditLogSchema)

module.exports = AuditLog
module.exports.AUDIT_ENTITY_TYPES = AUDIT_ENTITY_TYPES
