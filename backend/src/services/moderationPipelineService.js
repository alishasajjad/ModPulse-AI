const aiModerationService = require('./aiModerationService')
const moderationLogService = require('./moderationLogService')
const { emitModerationAlert } = require('./threatRealtimeService')
const { emitCopilotAlert, emitQueueUpdate } = require('./copilotRealtimeService')
const { scoreToSeverity } = require('../utils/threatSeverity')
const { updateReputationFromAction } = require('./reputationService')

/**
 * Run AI moderation analysis, persist log, and emit real-time alerts.
 */
const runModerationPipeline = async ({
  commentText,
  subreddit,
  username,
  redditMeta = {},
  alertThreshold = 55,
}) => {
  const analysis = await aiModerationService.analyzeComment(commentText)
  if (subreddit) analysis.subreddit = subreddit
  if (username) analysis.username = username
  if (redditMeta.commentId) analysis.redditCommentId = redditMeta.commentId
  if (redditMeta.postId) analysis.redditPostId = redditMeta.postId
  if (redditMeta.eventId) analysis.redditEventId = redditMeta.eventId
  if (redditMeta.source) analysis.source = redditMeta.source

  const log = await moderationLogService.saveModerationLog(analysis)

  if (username) {
    updateReputationFromAction({
      username,
      subreddit: log.subreddit || subreddit || 'all',
      action: analysis.recommendedAction,
      riskScore: analysis.riskScore,
    }).catch(() => {})
  }

  if (analysis.riskScore >= alertThreshold) {
    const alertPayload = {
      type: analysis.riskScore >= 80 ? 'critical' : 'warning',
      title: `Moderation alert: ${analysis.recommendedAction}`,
      subreddit: log.subreddit,
      riskScore: analysis.riskScore,
      severity: scoreToSeverity(analysis.riskScore),
      recommendedAction: analysis.recommendedAction,
      toxicityScore: analysis.toxicityScore,
      logId: log._id,
      source: redditMeta.source || 'api',
      redditCommentId: redditMeta.commentId,
      redditPostId: redditMeta.postId,
    }
    emitModerationAlert(alertPayload)
    emitCopilotAlert({
      ...alertPayload,
      user: log.username,
      content: commentText?.slice(0, 120),
      suggestedAction: analysis.recommendedAction,
    })
    emitQueueUpdate({ type: 'new_item', logId: log._id, subreddit: log.subreddit })
  }

  return { analysis, log }
}

module.exports = { runModerationPipeline }
