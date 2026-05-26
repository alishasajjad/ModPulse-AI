const RaidDetectionLog = require('../models/RaidDetectionLog')
const ThreatAlert = require('../models/ThreatAlert')
const ThreatInvestigation = require('../models/ThreatInvestigation')
const SuspiciousUser = require('../models/SuspiciousUser')
const ModeratorNote = require('../models/ModeratorNote')
const { createAuditLog } = require('./auditService')
const { emitThreatAlert, emitThreatMetrics } = require('./threatRealtimeService')
const { getIO } = require('../config/ioRegistry')

const emitThreatAction = (event, payload) => {
  const io = getIO()
  if (!io) return
  io.to('threat-dashboard').emit(event, {
    ...payload,
    timestamp: new Date().toISOString(),
  })
}

const resolveRaid = async ({ raidId, moderatorId = 'mod_1', moderatorName = 'Moderator', notes }) => {
  const raid = await RaidDetectionLog.findOneAndUpdate(
    { raidId },
    { status: 'resolved', endedAt: new Date() },
    { returnDocument: 'after' },
  ).lean()

  if (!raid) {
    const err = new Error('Raid not found')
    err.statusCode = 404
    throw err
  }

  await createAuditLog({
    entityType: 'raid',
    entityId: raidId,
    action: 'resolve_raid',
    actorId: moderatorId,
    actorName: moderatorName,
    subreddit: raid.subreddit,
    message: notes,
  })

  emitThreatAction('threat:raid-resolved', { raidId, subreddit: raid.subreddit })
  emitThreatMetrics({ activeRaids: -1 })

  return raid
}

const investigateUser = async ({
  username,
  subreddit,
  moderatorId = 'mod_1',
  moderatorName = 'Moderator',
  notes,
  linkedAlertId,
}) => {
  const started = Date.now()
  const investigation = await ThreatInvestigation.create({
    investigationId: `INV-${Date.now()}`,
    targetUsername: username,
    subreddit,
    status: 'in_progress',
    moderatorId,
    notes,
    linkedAlertId,
    responseTimeMs: 0,
  })

  await SuspiciousUser.findOneAndUpdate(
    { username, subreddit },
    { $set: { underInvestigation: true, lastInvestigatedAt: new Date() } },
    { upsert: false },
  )

  investigation.responseTimeMs = Date.now() - started

  await createAuditLog({
    entityType: 'user',
    entityId: username,
    action: 'investigate_user',
    actorId: moderatorId,
    actorName: moderatorName,
    subreddit,
    message: notes,
  })

  emitThreatAction('threat:investigation', {
    investigationId: investigation.investigationId,
    username,
    subreddit,
  })

  return investigation
}

const blockCoordinatedSpam = async ({
  subreddit,
  clusterId,
  moderatorId = 'mod_1',
  moderatorName = 'Moderator',
}) => {
  await ThreatAlert.create({
    alertId: `ALT-${Date.now()}`,
    type: 'spam',
    title: `Coordinated spam blocked${clusterId ? ` (${clusterId})` : ''}`,
    subreddit,
    riskScore: 75,
    severity: 'High',
    status: 'resolved',
    explanation: 'Moderator initiated coordinated spam block',
    resolvedAt: new Date(),
  })

  await createAuditLog({
    entityType: 'threat',
    entityId: clusterId || subreddit,
    action: 'block_coordinated_spam',
    actorId: moderatorId,
    actorName: moderatorName,
    subreddit,
  })

  emitThreatAction('threat:spam-blocked', { subreddit, clusterId })
  return { success: true, subreddit, clusterId }
}

const addThreatNote = async ({
  entityType = 'threat',
  entityId,
  subreddit,
  content,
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
    entityType: 'threat',
    entityId,
    action: 'add_threat_note',
    actorId: moderatorId,
    actorName: moderatorName,
    subreddit,
    message: content.slice(0, 200),
  })

  return note
}

const triggerLockdown = async ({
  subreddit,
  moderatorId = 'mod_1',
  moderatorName = 'Moderator',
  simulation = true,
}) => {
  const alert = await ThreatAlert.create({
    alertId: `ALT-${Date.now()}`,
    type: 'instability',
    title: simulation ? `[SIM] Emergency lockdown — ${subreddit}` : `Emergency lockdown — ${subreddit}`,
    subreddit,
    riskScore: 95,
    severity: 'Critical',
    status: 'active',
    isEmergency: true,
    explanation: simulation
      ? 'Simulated emergency lockdown — slow mode + thread locks recommended'
      : 'Emergency lockdown activated by moderator',
    metadata: { lockdown: true, simulation },
  })

  await createAuditLog({
    entityType: 'threat',
    entityId: alert.alertId,
    action: 'emergency_lockdown',
    actorId: moderatorId,
    actorName: moderatorName,
    subreddit,
    metadata: { simulation },
  })

  emitThreatAlert(alert)
  emitThreatAction('threat:lockdown', { subreddit, simulation, alertId: alert.alertId })

  return alert
}

const updateThreatSeverity = async ({
  alertId,
  direction = 'increase',
  moderatorId = 'mod_1',
  moderatorName = 'Moderator',
}) => {
  const alert = await ThreatAlert.findOne({ alertId }).lean()
  if (!alert) {
    const err = new Error('Alert not found')
    err.statusCode = 404
    throw err
  }

  const severities = ['Low', 'Moderate', 'High', 'Severe', 'Critical']
  let idx = severities.indexOf(alert.severity)
  if (direction === 'increase' && idx < severities.length - 1) idx += 1
  if (direction === 'decrease' && idx > 0) idx -= 1

  const riskDelta = direction === 'increase' ? 10 : -10
  const updated = await ThreatAlert.findOneAndUpdate(
    { alertId },
    {
      severity: severities[idx],
      riskScore: Math.max(0, Math.min(100, (alert.riskScore || 50) + riskDelta)),
    },
    { returnDocument: 'after' },
  ).lean()

  await createAuditLog({
    entityType: 'alert',
    entityId: alertId,
    action: `severity_${direction}`,
    actorId: moderatorId,
    actorName: moderatorName,
    subreddit: alert.subreddit,
  })

  emitThreatAction('threat:severity-changed', {
    alertId,
    severity: updated.severity,
    risk: updated.riskScore,
  })

  return updated
}

module.exports = {
  resolveRaid,
  investigateUser,
  blockCoordinatedSpam,
  addThreatNote,
  triggerLockdown,
  updateThreatSeverity,
}
