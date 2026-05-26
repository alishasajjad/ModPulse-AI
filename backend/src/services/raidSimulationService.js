const RaidSimulation = require('../models/RaidSimulation')
const RaidDetectionLog = require('../models/RaidDetectionLog')
const ThreatAlert = require('../models/ThreatAlert')
const ThreatActivityTimeline = require('../models/ThreatActivityTimeline')
const { simulateBatch } = require('./redditMockSimulator')
const { createAuditLog } = require('./auditService')
const { emitThreatAlert } = require('./threatRealtimeService')
const { getIO } = require('../config/ioRegistry')
const { newId } = require('../utils/ids')

let tickTimer = null
let activeSimulationId = null

const emitRaid = (event, payload) => {
  const io = getIO()
  if (!io) return
  io.to('threat-dashboard').emit(event, { ...payload, timestamp: new Date().toISOString() })
  io.to('analytics-dashboard').emit('analytics:live-metrics', {
    velocity: payload.commentsPerMinute || payload.threatLevel || 0,
    activeIncidents: payload.threatLevel > 60 ? 2 : 1,
    simulation: true,
    lastScan: new Date().toISOString(),
  })
}

const buildTrafficPoint = (tick, threatLevel) => ({
  time: `${tick}s`,
  incoming: Math.floor(threatLevel * 1.2),
  blocked: Math.floor(threatLevel * 0.85),
})

const runTick = async (sim) => {
  const tickId = `tick-${sim.simulationId}-${sim.tickCount + 1}`
  const threatLevel = Math.min(100, sim.threatLevel + 8 + Math.floor(Math.random() * 12))
  const users = sim.simulatedUsers + 3 + Math.floor(Math.random() * 8)
  const cpm = 20 + threatLevel

  await simulateBatch({ subreddit: sim.subreddit, count: 4, types: ['comment', 'post'] })

  const event = {
    tickId,
    type: 'toxic_burst',
    message: `Coordinated toxic burst — ${users} simulated accounts`,
    threatLevel,
    at: new Date(),
  }

  const updated = await RaidSimulation.findOneAndUpdate(
    { simulationId: sim.simulationId, status: 'running' },
    {
      $set: { threatLevel, simulatedUsers: users, commentsPerMinute: cpm, tickCount: sim.tickCount + 1 },
      $push: { events: { $each: [event], $slice: -50 } },
    },
    { returnDocument: 'after' },
  ).lean()

  if (!updated) return

  const traffic = Array.from({ length: 8 }, (_, i) =>
    buildTrafficPoint((updated.tickCount - 7 + i) * 3, threatLevel - i * 3),
  )

  if (updated.raidId) {
    await RaidDetectionLog.findOneAndUpdate(
      { raidId: updated.raidId },
      {
        riskScore: threatLevel,
        participantCount: users,
        peakIncomingRate: cpm,
        trafficSeries: traffic,
        severity: threatLevel >= 85 ? 'Critical' : threatLevel >= 65 ? 'High' : 'Moderate',
      },
    )
  }

  if (threatLevel >= 70 && updated.tickCount % 3 === 0) {
    const alert = await ThreatAlert.findOneAndUpdate(
      { alertId: `SIM-RAID-${updated.simulationId}` },
      {
        alertId: `SIM-RAID-${updated.simulationId}`,
        type: 'raid',
        title: `[SIM] Raid escalation — ${updated.subreddit}`,
        subreddit: updated.subreddit,
        riskScore: threatLevel,
        severity: threatLevel >= 85 ? 'Critical' : 'High',
        status: 'active',
        isEmergency: threatLevel >= 90,
        explanation: event.message,
        metadata: { simulationId: updated.simulationId, origin: 'simulation' },
      },
      { upsert: true, returnDocument: 'after' },
    ).lean()
    emitThreatAlert(alert)
  }

  await ThreatActivityTimeline.create({
    subreddit: updated.subreddit,
    eventType: 'raid',
    label: event.message,
    value: threatLevel,
    severity: threatLevel >= 85 ? 'Critical' : 'High',
    metadata: { simulationId: updated.simulationId, tickId },
  })

  emitRaid('raid:tick', {
    simulationId: updated.simulationId,
    threatLevel,
    simulatedUsers: users,
    commentsPerMinute: cpm,
    event,
  })
  emitRaid('raid:threat-level', { simulationId: updated.simulationId, threatLevel })
}

const startRaidSimulation = async ({
  subreddit = 'r/gaming',
  moderatorId = 'mod_1',
  moderatorName = 'Moderator',
} = {}) => {
  if (tickTimer && activeSimulationId) {
    const existing = await RaidSimulation.findOne({ simulationId: activeSimulationId }).lean()
    if (existing?.status === 'running') return existing
  }

  const simulationId = `SIM-${Date.now()}`
  const raidId = `RAID-SIM-${Date.now()}`

  const raid = await RaidDetectionLog.findOneAndUpdate(
    { raidId },
    {
      raidId,
      subreddit,
      status: 'active',
      severity: 'High',
      riskScore: 45,
      participantCount: 12,
      isEmergency: false,
      patternTemplate: 'coordinated_spam',
      trafficSeries: [buildTrafficPoint(0, 45)],
      heatmap: [
        { zone: 'comments', intensity: 0.6 },
        { zone: 'new_users', intensity: 0.75 },
      ],
      flowNodes: [
        { id: '1', label: 'First toxic post' },
        { id: '2', label: 'Escalation' },
        { id: '3', label: 'Raid peak' },
      ],
      recommendations: ['Enable slow mode', 'Lock thread', 'Mass mute suspicious accounts'],
      metadata: { isSimulation: true, simulationId },
    },
    { upsert: true, returnDocument: 'after' },
  ).lean()

  let sim = await RaidSimulation.create({
    simulationId,
    subreddit,
    status: 'running',
    threatLevel: 35,
    simulatedUsers: 12,
    commentsPerMinute: 24,
    raidId,
    recommendations: raid.recommendations || [],
    events: [],
  })

  sim = await RaidSimulation.findOneAndUpdate(
    { simulationId },
    {
      $push: {
        events: {
          tickId: 'start',
          type: 'raid_started',
          message: 'Raid simulation started',
          threatLevel: 35,
          at: new Date(),
        },
      },
    },
    { returnDocument: 'after' },
  )

  activeSimulationId = simulationId

  try {
    await createAuditLog({
      entityType: 'raid_simulation',
      entityId: simulationId,
      action: 'start',
      actorId: moderatorId,
      actorName: moderatorName,
      subreddit,
    })
  } catch (auditErr) {
    const logger = require('../utils/logger')
    logger.warn('Raid simulation audit log skipped', auditErr.message)
  }

  emitRaid('raid:started', {
    simulationId,
    raidId,
    subreddit,
    threatLevel: 35,
    simulatedUsers: 12,
    commentsPerMinute: 24,
    status: 'running',
  })

  tickTimer = setInterval(async () => {
    const current = await RaidSimulation.findOne({ simulationId, status: 'running' }).lean()
    if (!current) {
      clearInterval(tickTimer)
      tickTimer = null
      return
    }
    await runTick(current)
  }, 3500)

  return sim?.toObject ? sim.toObject() : sim
}

const stopRaidSimulation = async ({ simulationId, moderatorId = 'mod_1', moderatorName = 'Moderator' } = {}) => {
  const id = simulationId || activeSimulationId
  if (!id) {
    const err = new Error('No active simulation')
    err.statusCode = 404
    throw err
  }

  if (tickTimer) {
    clearInterval(tickTimer)
    tickTimer = null
  }
  activeSimulationId = null

  const sim = await RaidSimulation.findOneAndUpdate(
    { simulationId: id },
    { status: 'stopped', endedAt: new Date() },
    { returnDocument: 'after' },
  ).lean()

  if (sim?.raidId) {
    await RaidDetectionLog.findOneAndUpdate({ raidId: sim.raidId }, { status: 'contained' })
  }

  try {
    await createAuditLog({
      entityType: 'raid_simulation',
      entityId: id,
      action: 'stop',
      actorId: moderatorId,
      actorName: moderatorName,
      subreddit: sim?.subreddit,
    })
  } catch (auditErr) {
    const logger = require('../utils/logger')
    logger.warn('Raid stop audit log skipped', auditErr.message)
  }

  emitRaid('raid:ended', { simulationId: id, status: 'stopped', threatLevel: 0 })
  return sim
}

const resetRaidSimulation = async ({ simulationId } = {}) => {
  if (tickTimer) {
    clearInterval(tickTimer)
    tickTimer = null
  }
  activeSimulationId = null

  const filter = simulationId ? { simulationId } : { status: { $in: ['running', 'stopped'] } }
  const sims = await RaidSimulation.find(filter).lean()
  for (const s of sims) {
    if (s.raidId) await RaidDetectionLog.deleteOne({ raidId: s.raidId, 'metadata.isSimulation': true }).catch(() => {})
    await ThreatAlert.deleteOne({ alertId: `SIM-RAID-${s.simulationId}` }).catch(() => {})
  }
  await RaidSimulation.deleteMany(filter)
  emitRaid('raid:ended', { reset: true })
  return { reset: true, count: sims.length }
}

const getRaidSimulationStatus = async () => {
  const active = await RaidSimulation.findOne({ status: 'running' }).sort({ startedAt: -1 }).lean()
  const history = await RaidSimulation.find().sort({ startedAt: -1 }).limit(10).lean()
  return { active, history }
}

module.exports = {
  startRaidSimulation,
  stopRaidSimulation,
  resetRaidSimulation,
  getRaidSimulationStatus,
}
