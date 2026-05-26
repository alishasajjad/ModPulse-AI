const ThreatAlert = require('../models/ThreatAlert')
const AlertUpdate = require('../models/AlertUpdate')
const IncidentLog = require('../models/IncidentLog')
const { createAuditLog } = require('./auditService')
const { emitThreatAlert, emitThreatMetrics } = require('./threatRealtimeService')
const { getIO } = require('../config/ioRegistry')

const STATUS_MAP = {
  resolve: 'resolved',
  escalate: 'escalated',
  assign: 'monitoring',
  suppress: 'resolved',
  reopen: 'active',
}

const emitAlertUpdated = (payload) => {
  const io = getIO()
  if (!io) return
  io.to('threat-dashboard').emit('alert:updated', {
    ...payload,
    timestamp: new Date().toISOString(),
  })
}

const updateAlert = async ({
  alertId,
  action,
  moderatorId = 'mod_1',
  moderatorName = 'Moderator',
  notes,
  assignedModerator,
}) => {
  const alert = await ThreatAlert.findOne({ alertId }).lean()
  if (!alert) {
    const err = new Error('Alert not found')
    err.statusCode = 404
    throw err
  }

  const previousStatus = alert.status
  let newStatus = STATUS_MAP[action] || alert.status
  const update = { status: newStatus }

  if (action === 'resolve' || action === 'suppress') {
    update.resolvedAt = new Date()
    if (action === 'suppress') {
      update.metadata = { ...(alert.metadata || {}), falsePositive: true }
    }
  }

  if (action === 'escalate') {
    update.isEmergency = true
    const severities = ['Low', 'Moderate', 'High', 'Severe', 'Critical']
    const idx = severities.indexOf(alert.severity)
    if (idx < severities.length - 1) {
      update.severity = severities[idx + 1]
      update.riskScore = Math.min(100, (alert.riskScore || 50) + 15)
    }
  }

  if (action === 'assign' && assignedModerator) {
    update.metadata = { ...(alert.metadata || {}), assignedModerator }
    newStatus = 'monitoring'
    update.status = newStatus
  }

  const updated = await ThreatAlert.findOneAndUpdate({ alertId }, update, {
    returnDocument: 'after',
  }).lean()

  const updateId = `AUP-${Date.now()}`
  await AlertUpdate.create({
    updateId,
    alertId,
    action,
    previousStatus,
    newStatus,
    moderatorId,
    moderatorName,
    notes,
    metadata: { assignedModerator },
  })

  let incident = await IncidentLog.findOne({ alertId }).lean()
  if (!incident) {
    incident = await IncidentLog.create({
      incidentId: `INC-${Date.now()}`,
      alertId,
      title: alert.title,
      subreddit: alert.subreddit,
      severity: alert.severity,
      status: action === 'resolve' ? 'resolved' : 'investigating',
      assignedModerator: assignedModerator || moderatorName,
      timeline: [
        {
          action,
          actorId: moderatorId,
          actorName: moderatorName,
          detail: notes || action,
        },
      ],
    })
  } else {
    await IncidentLog.updateOne(
      { alertId },
      {
        $push: {
          timeline: {
            action,
            actorId: moderatorId,
            actorName: moderatorName,
            detail: notes || action,
          },
        },
        ...(action === 'resolve' ? { status: 'resolved', resolvedAt: new Date() } : {}),
        ...(assignedModerator ? { assignedModerator } : {}),
      },
    )
  }

  await createAuditLog({
    entityType: 'alert',
    entityId: alertId,
    action: `alert_${action}`,
    actorId: moderatorId,
    actorName: moderatorName,
    subreddit: alert.subreddit,
    message: notes,
    metadata: { previousStatus, newStatus },
  })

  const socketPayload = {
    alertId,
    action,
    status: newStatus,
    severity: updated.severity,
    risk: updated.riskScore,
    subreddit: updated.subreddit,
    title: updated.title,
  }

  emitAlertUpdated(socketPayload)
  if (action === 'escalate') {
    emitThreatAlert(updated)
  }

  emitThreatMetrics({ alertsResolved: action === 'resolve' ? 1 : 0 })

  return { alert: updated, incident, updateId }
}

const getIncidentDetails = async (alertId) => {
  const [alert, updates, incident] = await Promise.all([
    ThreatAlert.findOne({ alertId }).lean(),
    AlertUpdate.find({ alertId }).sort({ createdAt: -1 }).limit(20).lean(),
    IncidentLog.findOne({ alertId }).lean(),
  ])
  if (!alert) {
    const err = new Error('Alert not found')
    err.statusCode = 404
    throw err
  }
  return { alert, updates, incident }
}

const listAlerts = async ({ subreddit = 'all', status, severity, type, limit = 30 }) => {
  const query = {}
  if (subreddit && subreddit !== 'all') query.subreddit = subreddit
  if (status) query.status = status
  if (severity) query.severity = severity
  if (type) query.type = type

  const alerts = await ThreatAlert.find(query)
    .sort({ detectedAt: -1 })
    .limit(limit)
    .lean()

  return alerts
}

module.exports = { updateAlert, getIncidentDetails, listAlerts }
