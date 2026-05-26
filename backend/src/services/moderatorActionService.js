const ModeratorAction = require('../models/ModeratorAction')
const ModerationQueue = require('../models/ModerationQueue')
const ModerationDecision = require('../models/ModerationDecision')
const AIInterventionLog = require('../models/AIInterventionLog')
const ThreatAlert = require('../models/ThreatAlert')
const { createAuditLog } = require('./auditService')
const { emitCopilotAction, emitQueueUpdate, emitCopilotMetrics } = require('./copilotRealtimeService')

const executeAction = async ({
  queueId,
  actionType,
  moderatorId = 'mod_1',
  moderatorName = 'Moderator',
  notes,
  autoExecute = false,
}) => {
  const queueItem = queueId
    ? await ModerationQueue.findOne({ queueId }).lean()
    : null

  const actionId = `ACT-${Date.now()}`
  const action = await ModeratorAction.create({
    actionId,
    queueId,
    moderationLogId: queueItem?.moderationLogId,
    moderatorId,
    moderatorName: autoExecute ? 'AI Copilot' : moderatorName,
    actionType,
    subreddit: queueItem?.subreddit,
    targetUsername: queueItem?.username,
    executedBy: autoExecute ? 'copilot_auto' : 'moderator',
    aiRecommended: true,
    confidence: 0.9,
    notes,
    success: true,
  })

  if (queueItem) {
    await ModerationQueue.updateOne(
      { queueId },
      { status: 'resolved', resolvedAt: new Date() },
    )

    if (queueItem.moderationLogId) {
      await ModerationDecision.create({
        decisionId: `DEC-${Date.now()}`,
        moderationLogId: queueItem.moderationLogId,
        queueId,
        actionType,
        previousRecommendation: queueItem.suggestedAction,
        finalDecision: actionType,
        overridden: queueItem.suggestedAction !== actionType,
        moderatorId,
        moderatorName: autoExecute ? 'AI Copilot' : moderatorName,
        subreddit: queueItem.subreddit,
        username: queueItem.username,
        confidence: queueItem.aiConfidence,
      })
    }

    if (queueItem.threatAlertId) {
      const severityMap = {
        'Ban User': 'Critical',
        'Escalate Threat': 'Severe',
        'Escalate Case': 'Severe',
        'Remove Content': 'High',
      }
      if (severityMap[actionType]) {
        await ThreatAlert.findOneAndUpdate(
          { alertId: queueItem.threatAlertId },
          { severity: severityMap[actionType], status: 'monitoring' },
        )
      }
    }
  }

  await createAuditLog({
    entityType: 'queue',
    entityId: queueId || actionId,
    action: actionType,
    actorId: moderatorId,
    actorName: autoExecute ? 'AI Copilot' : moderatorName,
    subreddit: queueItem?.subreddit,
    metadata: { autoExecute },
  })

  emitCopilotMetrics({ actionsExecuted: 1, lastAction: actionType })

  const intervention = await AIInterventionLog.create({
    interventionId: `INT-${Date.now()}`,
    queueId,
    subreddit: queueItem?.subreddit || 'r/platform',
    interventionType: mapActionToIntervention(actionType),
    recommendedAction: queueItem?.suggestedAction,
    executedAction: actionType,
    triggerReason: notes || 'Moderator one-click action',
    aiSummary: `Executed ${actionType} via ModPulse Copilot`,
    confidence: 0.9,
    autoExecuted: autoExecute,
    success: true,
  })

  const payload = {
    actionId: action.actionId,
    actionType,
    queueId,
    subreddit: action.subreddit,
    targetUsername: action.targetUsername,
    executedBy: action.executedBy,
    timestamp: action.createdAt,
  }

  emitCopilotAction(payload)
  emitQueueUpdate({ type: 'resolved', queueId, actionType })

  return { action, intervention }
}

const getRecentActions = async ({ limit = 30, subreddit } = {}) => {
  const query = {}
  if (subreddit && subreddit !== 'all') query.subreddit = subreddit

  const actions = await ModeratorAction.find(query)
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean()

  return actions.map((a) => ({
    id: a.actionId,
    actionType: a.actionType,
    subreddit: a.subreddit,
    targetUsername: a.targetUsername,
    moderatorName: a.moderatorName,
    executedBy: a.executedBy,
    aiRecommended: a.aiRecommended,
    success: a.success,
    timestamp: a.createdAt,
  }))
}

const mapActionToIntervention = (actionType) => {
  const map = {
    'Remove Content': 'auto_remove',
    'Warn User': 'auto_warn',
    'Mute User': 'auto_warn',
    'Ban User': 'batch_action',
    'Enable Slow Mode': 'slow_mode',
    'Lock Thread': 'thread_lock',
    'Escalate Threat': 'escalation',
    'Escalate Case': 'escalation',
    'Ignore Report': 'alert',
    'Approve Content': 'alert',
    'Enable Auto-Remove': 'auto_remove',
    'Batch Ban': 'batch_action',
  }
  return map[actionType] || 'alert'
}

module.exports = { executeAction, getRecentActions }
