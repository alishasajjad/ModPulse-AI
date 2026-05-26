const Appeal = require('../models/Appeal')
const ModerationLog = require('../models/ModerationLog')
const { runModerationPipeline } = require('./moderationPipelineService')
const { createAuditLog } = require('./auditService')
const { buildExplanation } = require('../utils/commentExplanation')
const { getIO } = require('../config/ioRegistry')

const emitAppeal = (event, payload) => {
  const io = getIO()
  if (!io) return
  io.to('threat-dashboard').emit(event, { ...payload, timestamp: new Date().toISOString() })
}

const submitAppeal = async ({
  username,
  subreddit,
  contentRef,
  originalDecision,
  appealReason,
  commentText,
}) => {
  const appealId = `APL-${Date.now()}`
  let aiReanalysis = null

  if (commentText) {
    const { analysis } = await runModerationPipeline({
      commentText,
      subreddit,
      username,
      redditMeta: { source: 'appeal' },
    })
    aiReanalysis = {
      ...analysis,
      explanation: buildExplanation({ commentText, ...analysis, provider: analysis.analysisProvider }),
    }
  } else if (contentRef) {
    const log = await ModerationLog.findById(contentRef).lean()
    if (log?.commentText) {
      const { analysis } = await runModerationPipeline({
        commentText: log.commentText,
        subreddit: log.subreddit,
        username: log.username,
        redditMeta: { source: 'appeal' },
      })
      aiReanalysis = {
        ...analysis,
        explanation: buildExplanation({
          commentText: log.commentText,
          ...analysis,
          provider: analysis.analysisProvider,
        }),
      }
    }
  }

  const appeal = await Appeal.create({
    appealId,
    username,
    subreddit,
    contentRef,
    originalDecision,
    appealReason,
    status: aiReanalysis ? 'ai_reviewed' : 'pending',
    aiReanalysis,
  })

  await createAuditLog({
    entityType: 'appeal',
    entityId: appealId,
    action: 'submit',
    actorId: username,
    subreddit,
    message: appealReason?.slice(0, 200),
  })

  emitAppeal('appeal:created', appeal.toObject())
  return appeal.toObject()
}

const resolveAppeal = async ({
  appealId,
  decision,
  moderatorId = 'mod_1',
  moderatorName = 'Moderator',
}) => {
  const status = decision === 'approve' ? 'approved' : 'rejected'
  const appeal = await Appeal.findOneAndUpdate(
    { appealId },
    {
      status,
      moderatorDecision: decision,
      moderatorId,
      resolvedAt: new Date(),
    },
    { returnDocument: 'after' },
  ).lean()

  if (!appeal) {
    const err = new Error('Appeal not found')
    err.statusCode = 404
    throw err
  }

  await createAuditLog({
    entityType: 'appeal',
    entityId: appealId,
    action: `appeal_${status}`,
    actorId: moderatorId,
    actorName: moderatorName,
    subreddit: appeal.subreddit,
  })

  emitAppeal('appeal:updated', appeal)
  return appeal
}

const listAppeals = async ({ status, limit = 50 } = {}) => {
  const query = {}
  if (status) query.status = status
  const appeals = await Appeal.find(query).sort({ createdAt: -1 }).limit(limit).lean()
  const stats = {
    pending: await Appeal.countDocuments({ status: 'pending' }),
    ai_reviewed: await Appeal.countDocuments({ status: 'ai_reviewed' }),
    approved: await Appeal.countDocuments({ status: 'approved' }),
    rejected: await Appeal.countDocuments({ status: 'rejected' }),
    total: await Appeal.countDocuments(),
  }
  return { appeals, stats }
}

module.exports = { submitAppeal, resolveAppeal, listAppeals }
