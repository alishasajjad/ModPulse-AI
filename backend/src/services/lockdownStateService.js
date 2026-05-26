const LockdownState = require('../models/LockdownState')
const { createAuditLog } = require('./auditService')
const { emitThreatAlert } = require('./threatRealtimeService')
const ThreatAlert = require('../models/ThreatAlert')
const { getIO } = require('../config/ioRegistry')

const emitLockdown = (state) => {
  const io = getIO()
  if (!io) return
  io.to('threat-dashboard').emit('lockdown:updated', {
    ...state,
    timestamp: new Date().toISOString(),
  })
}

const getLockdownState = async (subreddit = 'all') => {
  return LockdownState.findOne({ subreddit }).lean()
}

const activateLockdown = async ({
  subreddit = 'all',
  moderatorId = 'mod_1',
  moderatorName = 'Moderator',
  freezePosting = true,
  slowMode = true,
  subredditLocked = true,
  massMuteActive = false,
  message,
}) => {
  const state = await LockdownState.findOneAndUpdate(
    { subreddit },
    {
      stateId: `lockdown-${subreddit}`,
      subreddit,
      active: true,
      freezePosting,
      slowMode,
      subredditLocked,
      massMuteActive,
      message: message || `Emergency lockdown active on ${subreddit}`,
      activatedBy: moderatorId,
      activatedAt: new Date(),
    },
    { upsert: true, returnDocument: 'after' },
  ).lean()

  await createAuditLog({
    entityType: 'lockdown',
    entityId: state.stateId,
    action: 'activate',
    actorId: moderatorId,
    actorName: moderatorName,
    subreddit,
  })

  const alert = await ThreatAlert.create({
    alertId: `LOCK-${Date.now()}`,
    type: 'instability',
    title: `LOCKDOWN — ${subreddit}`,
    subreddit,
    riskScore: 98,
    severity: 'Critical',
    status: 'active',
    isEmergency: true,
    explanation: state.message,
    metadata: { lockdown: true, state },
  })

  emitThreatAlert(alert)
  emitLockdown(state)

  return state
}

const clearLockdown = async ({
  subreddit = 'all',
  moderatorId = 'mod_1',
  moderatorName = 'Moderator',
}) => {
  const state = await LockdownState.findOneAndUpdate(
    { subreddit },
    {
      active: false,
      freezePosting: false,
      slowMode: false,
      subredditLocked: false,
      massMuteActive: false,
    },
    { upsert: true, returnDocument: 'after' },
  ).lean()

  emitLockdown(state)

  await createAuditLog({
    entityType: 'lockdown',
    entityId: state?.stateId,
    action: 'clear',
    actorId: moderatorId,
    actorName: moderatorName,
    subreddit,
  })

  return state
}

const isPostingAllowed = async (subreddit) => {
  const state = await LockdownState.findOne({ subreddit, active: true }).lean()
  if (!state) return true
  return !state.freezePosting && !state.subredditLocked
}

module.exports = {
  getLockdownState,
  activateLockdown,
  clearLockdown,
  isPostingAllowed,
}
