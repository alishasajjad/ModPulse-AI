const RaidDetectionLog = require('../models/RaidDetectionLog')
const ThreatActivityTimeline = require('../models/ThreatActivityTimeline')
const ThreatAlert = require('../models/ThreatAlert')
const RaidSimulation = require('../models/RaidSimulation')
const ModeratorAction = require('../models/ModeratorAction')

const buildSteps = (items) =>
  items
    .filter(Boolean)
    .sort((a, b) => new Date(a.at || a.timestamp || a.createdAt) - new Date(b.at || b.timestamp || b.createdAt))
    .map((item, index) => ({
      id: item.id || item.tickId || item.alertId || `step-${index}`,
      phase: item.phase || item.type || item.eventType || 'event',
      label: item.label || item.message || item.title || 'Timeline event',
      at: item.at || item.timestamp || item.createdAt,
      severity: item.severity,
      metadata: item.metadata || {},
    }))

const getIncidentTimeline = async ({ incidentId, type = 'raid' }) => {
  const steps = []

  if (type === 'simulation' || String(incidentId).startsWith('SIM-')) {
    const sim = await RaidSimulation.findOne({ simulationId: incidentId }).lean()
    if (sim) {
      steps.push({
        id: 'start',
        phase: 'first_toxic_post',
        label: 'Raid simulation started',
        at: sim.startedAt,
        severity: 'Moderate',
      })
      for (const ev of sim.events || []) {
        steps.push({
          id: ev.tickId,
          phase: ev.type === 'toxic_burst' ? 'escalation' : 'event',
          label: ev.message,
          at: ev.at,
          severity: ev.threatLevel >= 85 ? 'Critical' : 'High',
          metadata: { threatLevel: ev.threatLevel },
        })
      }
      if (sim.status !== 'running') {
        steps.push({
          id: 'recovery',
          phase: 'recovery',
          label: 'Simulation stopped',
          at: sim.endedAt || sim.updatedAt,
          severity: 'Low',
        })
      }
      return { incidentId, type: 'simulation', steps: buildSteps(steps) }
    }
  }

  const raid = await RaidDetectionLog.findOne({
    $or: [{ raidId: incidentId }, { simulationId: incidentId }],
  }).lean()

  if (raid) {
    steps.push({
      id: 'first',
      phase: 'first_toxic_post',
      label: 'First coordinated toxic activity detected',
      at: raid.startedAt,
      severity: raid.severity,
    })
    for (const node of raid.flowNodes || []) {
      steps.push({
        id: node.id,
        phase: node.label?.toLowerCase().includes('lock') ? 'lockdown' : 'escalation',
        label: node.label,
        at: raid.startedAt,
        severity: raid.severity,
      })
    }
  }

  const timelineEvents = await ThreatActivityTimeline.find({
    'metadata.simulationId': incidentId,
  })
    .sort({ timestamp: 1 })
    .limit(50)
    .lean()

  for (const ev of timelineEvents) {
    steps.push({
      id: String(ev._id),
      phase: ev.eventType,
      label: ev.label || ev.eventType,
      at: ev.timestamp,
      severity: ev.severity,
    })
  }

  const alerts = await ThreatAlert.find({
    $or: [{ 'metadata.simulationId': incidentId }, { alertId: new RegExp(incidentId) }],
  })
    .sort({ createdAt: 1 })
    .lean()

  for (const a of alerts) {
    steps.push({
      id: a.alertId,
      phase: a.metadata?.lockdown ? 'lockdown' : 'moderator_action',
      label: a.title,
      at: a.createdAt,
      severity: a.severity,
    })
  }

  const actions = await ModeratorAction.find({ linkedRaidId: incidentId }).sort({ createdAt: 1 }).limit(20).lean()
  for (const act of actions) {
    steps.push({
      id: act.actionId || String(act._id),
      phase: 'moderator_action',
      label: act.actionType || 'Moderator action',
      at: act.createdAt,
      severity: 'Moderate',
    })
  }

  if (raid?.status === 'resolved' || raid?.endedAt) {
    steps.push({
      id: 'recovery',
      phase: 'recovery',
      label: 'Incident contained / resolved',
      at: raid.endedAt || raid.updatedAt,
      severity: 'Low',
    })
  }

  return { incidentId, type, steps: buildSteps(steps) }
}

module.exports = { getIncidentTimeline, buildSteps }
