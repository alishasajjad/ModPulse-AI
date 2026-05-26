const ModeratorWorkload = require('../models/ModeratorWorkload')
const ModerationQueue = require('../models/ModerationQueue')
const ModeratorAction = require('../models/ModeratorAction')
const {
  calculateEfficiencyScore,
  detectModeratorOverload,
} = require('../utils/moderatorEfficiency')

const MODERATORS = [
  { moderatorId: 'mod_1', moderatorName: 'u/ModPulseLead' },
  { moderatorId: 'mod_2', moderatorName: 'u/CommunityGuard' },
  { moderatorId: 'mod_3', moderatorName: 'u/SpamHunter' },
  { moderatorId: 'mod_4', moderatorName: 'u/NightShiftMod' },
]

const getWorkloadAnalytics = async () => {
  const pendingCount = await ModerationQueue.countDocuments({
    status: { $in: ['pending', 'in_review', 'escalated'] },
  })

  const stored = await ModeratorWorkload.find({ period: 'daily' })
    .sort({ updatedAt: -1 })
    .limit(4)
    .lean()

  if (stored.length >= 4) {
    const teamOverload = detectModeratorOverload({
      pendingQueue: pendingCount,
      activeModerators: stored.length,
      avgResponseMinutes:
        stored.reduce((s, m) => s + m.avgResponseMinutes, 0) / stored.length,
    })

    return {
      team: {
        pendingQueue: pendingCount,
        activeModerators: stored.length,
        ...teamOverload,
      },
      moderators: stored.map(formatModeratorWorkload),
      charts: {
        teamTimeline: buildTeamTimeline(stored),
        loadDistribution: stored.map((m) => ({
          name: m.moderatorName,
          pending: m.pendingAssigned,
          completed: m.actionsCompleted,
        })),
      },
    }
  }

  const moderators = MODERATORS.map((mod, i) => {
    const pendingAssigned = Math.floor(pendingCount / MODERATORS.length) + (i === 0 ? pendingCount % 4 : 0)
    const actionsCompleted = 45 + Math.floor(Math.random() * 80)
    const avgResponseMinutes = 12 + i * 8
    const efficiencyScore = calculateEfficiencyScore({
      actionsCompleted,
      avgResponseMinutes,
      accuracyRate: 0.94 - i * 0.02,
      escalationRate: 0.08 + i * 0.03,
      backlogCleared: actionsCompleted * 0.8,
    })

    return {
      ...mod,
      actionsCompleted,
      pendingAssigned,
      avgResponseMinutes,
      accuracyRate: 0.94 - i * 0.02,
      escalationRate: 0.08 + i * 0.03,
      efficiencyScore,
      overloaded: pendingAssigned > 20,
      subreddits: ['r/gaming', 'r/technology', 'r/worldnews'].slice(0, 3 - i),
      timeline: buildModeratorTimeline(actionsCompleted),
    }
  })

  const teamOverload = detectModeratorOverload({
    pendingQueue: pendingCount,
    activeModerators: moderators.length,
    avgResponseMinutes:
      moderators.reduce((s, m) => s + m.avgResponseMinutes, 0) / moderators.length,
  })

  return {
    team: {
      pendingQueue: pendingCount,
      activeModerators: moderators.length,
      avgEfficiency: round(
        moderators.reduce((s, m) => s + m.efficiencyScore, 0) / moderators.length,
      ),
      ...teamOverload,
    },
    moderators: moderators.map(formatModeratorWorkload),
    automationSuggestions: teamOverload.overloaded
      ? [
          'Enable auto-remove for spam confidence ≥ 90%',
          'Batch-dismiss low-risk items older than 24h',
          'Reassign escalated cases to senior moderators',
        ]
      : ['Maintain current automation thresholds'],
    charts: {
      teamTimeline: buildTeamTimeline(moderators),
      loadDistribution: moderators.map((m) => ({
        name: m.moderatorName,
        pending: m.pendingAssigned,
        completed: m.actionsCompleted,
      })),
    },
  }
}

const formatModeratorWorkload = (m) => ({
  moderatorId: m.moderatorId,
  name: m.moderatorName,
  actionsCompleted: m.actionsCompleted,
  pendingAssigned: m.pendingAssigned,
  avgResponseMinutes: m.avgResponseMinutes,
  accuracyRate: Math.round((m.accuracyRate || 0.95) * 100),
  efficiencyScore: m.efficiencyScore,
  overloaded: m.overloaded,
  subreddits: m.subreddits,
  timeline: m.timeline,
})

const buildModeratorTimeline = (base) => [
  { hour: '6a', actions: Math.floor(base * 0.1), pending: 8 },
  { hour: '9a', actions: Math.floor(base * 0.2), pending: 14 },
  { hour: '12p', actions: Math.floor(base * 0.25), pending: 22 },
  { hour: '3p', actions: Math.floor(base * 0.2), pending: 18 },
  { hour: '6p', actions: Math.floor(base * 0.15), pending: 12 },
  { hour: '9p', actions: Math.floor(base * 0.1), pending: 6 },
]

const buildTeamTimeline = (moderators) => {
  const hours = ['6a', '9a', '12p', '3p', '6p', '9p']
  return hours.map((hour) => ({
    hour,
    actions: moderators.reduce(
      (s, m) => s + (m.timeline?.find((t) => t.hour === hour)?.actions || 5),
      0,
    ),
    pending: moderators.reduce(
      (s, m) => s + (m.timeline?.find((t) => t.hour === hour)?.pending || 3),
      0,
    ),
  }))
}

const round = (n) => Math.round(n * 10) / 10

module.exports = { getWorkloadAnalytics, MODERATORS }
