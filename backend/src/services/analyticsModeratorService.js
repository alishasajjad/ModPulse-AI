const ModeratorPerformance = require('../models/ModeratorPerformance')
const ModeratorAction = require('../models/ModeratorAction')
const { aggregateDaily } = require('../utils/chartAggregation')

const SEED_MODERATORS = [
  { name: 'u/ModTeamLead', actions: 1240, responseMin: 1.2, efficiency: 96 },
  { name: 'u/AutoModPrime', actions: 3840, responseMin: 0.1, efficiency: 99 },
  { name: 'u/SeniorMod_Alex', actions: 890, responseMin: 2.8, efficiency: 88 },
  { name: 'u/NightShift_Mod', actions: 620, responseMin: 4.1, efficiency: 82 },
  { name: 'u/WeekendMod', actions: 445, responseMin: 3.2, efficiency: 85 },
]

const getModeratorAnalytics = async (actions, logs) => {
  const stored = await ModeratorPerformance.find({ period: 'weekly' })
    .sort({ efficiency: -1 })
    .limit(10)
    .lean()

  const moderatorPerformance = stored.length
    ? stored.map((m) => ({
        name: m.moderatorName,
        actions: m.actions,
        responseMin: m.responseMin,
        efficiency: m.efficiency,
      }))
    : SEED_MODERATORS

  const dailyModeration = aggregateDaily(actions.length ? actions : logs)
  const decisionBreakdown = buildDecisionBreakdown(logs)

  return {
    moderatorPerformance,
    dailyModeration,
    decisionBreakdown,
    charts: {
      moderatorPerformance,
      dailyModeration,
      decisionBreakdown,
    },
  }
}

const buildDecisionBreakdown = (logs) => {
  if (!logs.length) {
    return [
      { name: 'Remove', value: 42, fill: '#ef4444' },
      { name: 'Warn', value: 22, fill: '#eab308' },
      { name: 'Mute', value: 18, fill: '#3b82f6' },
      { name: 'Ban', value: 12, fill: '#ff4500' },
      { name: 'Ignore', value: 6, fill: '#6b7280' },
    ]
  }

  const map = {
    Remove: { name: 'Remove', value: 0, fill: '#ef4444' },
    Warn: { name: 'Warn', value: 0, fill: '#eab308' },
    Mute: { name: 'Mute', value: 0, fill: '#3b82f6' },
    Safe: { name: 'Ignore', value: 0, fill: '#6b7280' },
    Ignore: { name: 'Ignore', value: 0, fill: '#6b7280' },
  }

  logs.forEach((l) => {
    const action = l.recommendedAction || 'Safe'
    const key = map[action] ? action : 'Safe'
    if (map[key]) map[key].value += 1
  })

  const banCount = logs.filter((l) => l.riskScore >= 85).length
  const result = Object.values(map).filter((m) => m.value > 0)
  if (banCount) result.push({ name: 'Ban', value: banCount, fill: '#ff4500' })

  return result.length ? result : buildDecisionBreakdown([])
}

module.exports = { getModeratorAnalytics, SEED_MODERATORS }
