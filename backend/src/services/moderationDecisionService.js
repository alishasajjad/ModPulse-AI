const ModerationLog = require('../models/ModerationLog')
const ModerationDecision = require('../models/ModerationDecision')
const ModeratorNote = require('../models/ModeratorNote')
const { runModerationPipeline } = require('./moderationPipelineService')
const { createAuditLog } = require('./auditService')
const { getIO } = require('../config/ioRegistry')

const emitModerationDecision = (payload) => {
  const io = getIO()
  if (!io) return
  io.to('copilot-dashboard').emit('moderation:decision', {
    ...payload,
    timestamp: new Date().toISOString(),
  })
}

const overrideDecision = async ({
  logId,
  finalDecision,
  moderatorId = 'mod_1',
  moderatorName = 'Moderator',
  notes,
  queueId,
}) => {
  const log = await ModerationLog.findById(logId).lean()
  if (!log) {
    const err = new Error('Moderation log not found')
    err.statusCode = 404
    throw err
  }

  const decision = await ModerationDecision.create({
    decisionId: `DEC-${Date.now()}`,
    moderationLogId: log._id,
    queueId,
    actionType: finalDecision,
    previousRecommendation: log.recommendedAction,
    finalDecision,
    overridden: log.recommendedAction !== finalDecision,
    moderatorId,
    moderatorName,
    notes,
    subreddit: log.subreddit,
    username: log.username,
    confidence: 1 - (log.toxicityScore || 0),
    explanation: notes,
  })

  await ModerationLog.findByIdAndUpdate(logId, {
    recommendedAction: finalDecision,
  })

  await createAuditLog({
    entityType: 'moderation',
    entityId: String(logId),
    action: 'override_decision',
    actorId: moderatorId,
    actorName: moderatorName,
    subreddit: log.subreddit,
    metadata: { previous: log.recommendedAction, final: finalDecision },
  })

  emitModerationDecision({ logId, finalDecision, overridden: decision.overridden })
  return decision
}

const rerunAnalysis = async ({ logId, moderatorId = 'mod_1' }) => {
  const log = await ModerationLog.findById(logId).lean()
  if (!log) {
    const err = new Error('Moderation log not found')
    err.statusCode = 404
    throw err
  }

  const { analysis, log: updatedLog } = await runModerationPipeline({
    commentText: log.commentText,
    subreddit: log.subreddit,
    username: log.username,
  })

  await createAuditLog({
    entityType: 'moderation',
    entityId: String(logId),
    action: 'rerun_analysis',
    actorId: moderatorId,
    subreddit: log.subreddit,
  })

  return { analysis, log: updatedLog, previousLogId: logId }
}

const addNote = async ({
  entityType = 'moderation_log',
  entityId,
  content,
  subreddit,
  moderatorId = 'mod_1',
  moderatorName = 'Moderator',
}) => {
  const note = await ModeratorNote.create({
    noteId: `NOTE-${Date.now()}`,
    entityType,
    entityId: String(entityId),
    moderatorId,
    moderatorName,
    subreddit,
    content,
  })

  await createAuditLog({
    entityType: 'moderation',
    entityId: String(entityId),
    action: 'add_note',
    actorId: moderatorId,
    actorName: moderatorName,
    subreddit,
    message: content.slice(0, 200),
  })

  return note
}

const getHistory = async ({ limit = 50, subreddit } = {}) => {
  const query = {}
  if (subreddit && subreddit !== 'all') query.subreddit = subreddit

  const [decisions, notes, logs] = await Promise.all([
    ModerationDecision.find(query).sort({ createdAt: -1 }).limit(limit).lean(),
    ModeratorNote.find(query).sort({ createdAt: -1 }).limit(limit).lean(),
    ModerationLog.find(query).sort({ createdAt: -1 }).limit(limit).lean(),
  ])

  return { decisions, notes, logs }
}

module.exports = { overrideDecision, rerunAnalysis, addNote, getHistory }
