const moderationLogService = require('../services/moderationLogService')
const moderationDecisionService = require('../services/moderationDecisionService')
const { runModerationPipeline } = require('../services/moderationPipelineService')
const ApiError = require('../utils/ApiError')

/**
 * POST /api/moderation/analyze
 * Body: { commentText: string }
 */
const analyzeComment = async (req, res) => {
  const { commentText, subreddit, username } = req.body
  const { analysis, log } = await runModerationPipeline({ commentText, subreddit, username })

  res.status(201).json({
    success: true,
    data: {
      id: log._id,
      toxicityScore: analysis.toxicityScore,
      spamProbability: analysis.spamProbability,
      aggressionLevel: analysis.aggressionLevel,
      sentiment: analysis.sentiment,
      riskScore: analysis.riskScore,
      recommendedAction: analysis.recommendedAction,
      analysisProvider: analysis.analysisProvider,
      reasonSummary: analysis.reasonSummary ?? '',
      highlightedPhrases: analysis.highlightedPhrases ?? [],
      toxicityCategory: analysis.toxicityCategory ?? 'abuse',
      confidence: analysis.confidence ?? Math.round((analysis.toxicityScore || 0) * 100),
      provider: analysis.provider ?? analysis.analysisProvider ?? 'heuristic',
      aiReasoning: analysis.aiReasoning ?? '',
      subreddit: log.subreddit,
      createdAt: log.createdAt,
    },
  })
}

/**
 * GET /api/moderation/logs
 */
const getLogs = async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit, 10) || 20, 100)
  const logs = await moderationLogService.getRecentLogs(limit)

  res.json({
    success: true,
    count: logs.length,
    data: logs,
  })
}

/**
 * GET /api/moderation/logs/:id
 */
const getLogById = async (req, res) => {
  const log = await moderationLogService.getLogById(req.params.id)

  if (!log) {
    throw new ApiError(404, 'Moderation log not found')
  }

  res.json({
    success: true,
    data: log,
  })
}

const patchLog = async (req, res) => {
  const { finalDecision, notes, queueId } = req.body
  if (!finalDecision) throw new ApiError(400, 'finalDecision is required')

  const data = await moderationDecisionService.overrideDecision({
    logId: req.params.id,
    finalDecision,
    notes,
    queueId,
    moderatorId: req.body.moderatorId,
    moderatorName: req.body.moderatorName,
  })

  res.json({ success: true, message: 'Decision updated', data })
}

const rerunLog = async (req, res) => {
  const data = await moderationDecisionService.rerunAnalysis({
    logId: req.params.id,
    moderatorId: req.body.moderatorId,
  })
  res.json({ success: true, message: 'Analysis re-run complete', data })
}

const addNote = async (req, res) => {
  if (!req.body.content) throw new ApiError(400, 'content is required')
  const data = await moderationDecisionService.addNote(req.body)
  res.json({ success: true, message: 'Note saved', data })
}

const getHistory = async (req, res) => {
  const data = await moderationDecisionService.getHistory({
    limit: parseInt(req.query.limit, 10) || 50,
    subreddit: req.query.subreddit,
  })
  res.json({ success: true, data })
}

module.exports = {
  analyzeComment,
  getLogs,
  getLogById,
  patchLog,
  rerunLog,
  addNote,
  getHistory,
}
