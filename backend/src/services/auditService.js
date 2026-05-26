const AuditLog = require('../models/AuditLog')

const createAuditLog = async ({
  entityType,
  entityId,
  action,
  actorId = 'mod_1',
  actorName = 'Moderator',
  subreddit,
  success = true,
  message,
  metadata,
}) => {
  const auditId = `AUD-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
  return AuditLog.create({
    auditId,
    entityType,
    entityId: String(entityId || ''),
    action,
    actorId,
    actorName,
    subreddit,
    success,
    message,
    metadata,
  })
}

const getRecentAuditLogs = async ({ limit = 50, entityType, subreddit } = {}) => {
  const query = {}
  if (entityType) query.entityType = entityType
  if (subreddit && subreddit !== 'all') query.subreddit = subreddit
  return AuditLog.find(query).sort({ createdAt: -1 }).limit(limit).lean()
}

module.exports = { createAuditLog, getRecentAuditLogs }
