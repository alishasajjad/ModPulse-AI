const crypto = require('crypto')
const RedditEvent = require('../models/RedditEvent')
const { normalizeRedditEvent } = require('../utils/redditNormalizer')
const { runModerationPipeline } = require('./moderationPipelineService')
const { analyzeReport } = require('./reportAnalyzerService')
const devvitInstall = require('./devvitInstallService')
const threatDetectionService = require('./threatDetectionService')
const { emitThreatAlert, emitThreatMetrics } = require('./threatRealtimeService')
const { emitAnalyticsUpdate } = require('./analyticsRealtimeService')
const { newId } = require('../utils/ids')
const logger = require('../utils/devvitLogger')

const activityWindows = new Map()

const recordActivity = (subreddit) => {
  const key = subreddit
  const now = Date.now()
  if (!activityWindows.has(key)) activityWindows.set(key, [])
  const window = activityWindows.get(key).filter((t) => now - t < 120000)
  window.push(now)
  activityWindows.set(key, window)
  return window.length
}

const detectActivitySpike = async (normalized, installation) => {
  const count = recordActivity(normalized.subreddit)
  if (count < 15) return null

  const payload = {
    id: newId('SPIKE'),
    type: 'instability',
    title: 'Community activity spike detected',
    subreddit: normalized.subreddit,
    riskScore: Math.min(99, 50 + count),
    severity: count >= 25 ? 'Critical' : 'High',
    impact: 'medium',
    explanation: `${count} Reddit events in 2 minutes on ${normalized.subreddit}`,
    recommendations: ['Review mod queue', 'Enable slow mode if heated'],
    isEmergency: count >= 30,
    detectedAt: new Date(),
  }

  emitThreatAlert(payload)
  emitThreatMetrics({ subreddit: normalized.subreddit, velocity: count, source: 'reddit' })
  return payload
}

const processCommentOrPost = async (normalized, installation) => {
  if (!normalized.contentText?.trim()) {
    return { skipped: true, reason: 'empty_content' }
  }

  const threshold = installation?.settings?.autoAlertThreshold ?? 55
  const { analysis, log } = await runModerationPipeline({
    commentText: normalized.contentText,
    subreddit: normalized.subreddit,
    username: normalized.username,
    redditMeta: {
      commentId: normalized.commentId,
      postId: normalized.postId,
      eventId: normalized.eventId,
      source: 'reddit',
    },
    alertThreshold: threshold,
  })

  if (analysis.riskScore >= 75) {
    emitThreatAlert({
      alertId: newId('REDDIT'),
      type: analysis.spamProbability >= 0.7 ? 'spam' : 'toxic',
      title: `Reddit ${normalized.contentKind}: ${analysis.recommendedAction}`,
      subreddit: normalized.subreddit,
      riskScore: analysis.riskScore,
      severity: analysis.riskScore >= 90 ? 'Critical' : 'High',
      impact: 'high',
      explanation: `Live Reddit ${normalized.contentKind} flagged by ModPulse AI`,
      recommendations: [analysis.recommendedAction],
      isEmergency: analysis.riskScore >= 90,
      detectedAt: new Date(),
    })
  }

  emitAnalyticsUpdate({
    subreddit: normalized.subreddit,
    event: 'reddit_ingest',
    riskScore: analysis.riskScore,
  })

  return { analysis, logId: log._id, riskScore: analysis.riskScore }
}

const processReport = async (normalized) => {
  const reportItem = {
    content: normalized.contentText,
    commentText: normalized.contentText,
    reportCount: 1,
    subreddit: normalized.subreddit,
    username: normalized.username,
    toxicityScore: 0.5,
    riskScore: 60,
  }
  const reportAnalysis = analyzeReport(reportItem, { threatActive: false })
  return { reportAnalysis, action: reportAnalysis.suggestedAction }
}

const processModAction = async (normalized) => {
  emitAnalyticsUpdate({
    subreddit: normalized.subreddit,
    event: 'mod_action',
    action: normalized.modAction,
    target: normalized.modActionTarget,
  })
  return { synced: true, action: normalized.modAction }
}

const processRedditEvent = async (rawPayload) => {
  const normalized = normalizeRedditEvent(rawPayload)
  let installation = await devvitInstall.getInstallation(normalized.subreddit)

  if (!installation) {
    installation = await devvitInstall.installSubreddit({
      subreddit: normalized.subreddit,
      installedBy: 'auto-ingest',
    })
  }

  if (installation?.status !== 'active') {
    return { status: 'skipped', reason: 'subreddit_not_active' }
  }

  const existing = await RedditEvent.findOne({ eventId: normalized.eventId }).lean()
  if (existing?.status === 'completed') {
    return { status: 'duplicate', eventId: normalized.eventId }
  }

  const eventDoc = await RedditEvent.findOneAndUpdate(
    { eventId: normalized.eventId },
    {
      eventId: normalized.eventId,
      eventType: normalized.eventType,
      subreddit: normalized.subreddit,
      contentKind: normalized.contentKind,
      status: 'processing',
      $inc: { attempts: 1 },
      payloadHash: crypto
        .createHash('sha256')
        .update(JSON.stringify(rawPayload))
        .digest('hex')
        .slice(0, 24),
    },
    { upsert: true, returnDocument: 'after' },
  )

  try {
    let result = {}

    const type = normalized.eventType.toLowerCase()

    if (
      type.includes('comment') &&
      installation.settings?.monitorComments !== false &&
      (type.includes('create') || type.includes('submit'))
    ) {
      result = await processCommentOrPost(normalized, installation)
    } else if (
      type.includes('post') &&
      installation.settings?.monitorPosts !== false &&
      (type.includes('create') || type.includes('submit'))
    ) {
      result = await processCommentOrPost(normalized, installation)
    } else if (type.includes('report') && installation.settings?.monitorReports !== false) {
      result = await processReport(normalized)
    } else if (type.includes('mod') && installation.settings?.monitorModQueue !== false) {
      result = await processModAction(normalized)
    } else if (type.includes('automod') || type.includes('filter')) {
      result = await processCommentOrPost(normalized, installation)
    } else {
      result = { skipped: true, reason: 'unhandled_event_type' }
    }

    const spike = await detectActivitySpike(normalized, installation)

    await RedditEvent.findByIdAndUpdate(eventDoc._id, {
      status: 'completed',
      riskScore: result.riskScore,
      moderationLogId: result.logId,
      result: { ...result, spike: spike ? true : undefined },
      processedAt: new Date(),
    })

    await devvitInstall.recordEventStats(normalized.subreddit)

    if (result.riskScore >= 70) {
      await threatDetectionService.fetchLogs(normalized.subreddit, '24h').catch(() => [])
    }

    return { status: 'completed', eventId: normalized.eventId, result }
  } catch (err) {
    await RedditEvent.findByIdAndUpdate(eventDoc._id, {
      status: 'failed',
      errorMessage: err.message,
      processedAt: new Date(),
    })
    logger.error('Event processing failed', { eventId: normalized.eventId, error: err.message })
    throw err
  }
}

module.exports = { processRedditEvent, normalizeRedditEvent }
