const { seedThreatData } = require('./threatSeedService')
const { seedCopilotData } = require('./copilotSeedService')
const { seedAnalyticsData } = require('./analyticsSeedService')
const { seedCommunityData } = require('./communitySeedService')
const { isSeedComplete, markSeedComplete } = require('../utils/seedRegistry')

const runSeed = async (name, fn) => {
  if (await isSeedComplete(name)) {
    return { name, skipped: true }
  }
  const result = await fn()
  await markSeedComplete(name, result)
  return { name, ...result }
}

const runAllSeeds = async () => {
  console.log('[Seeds] Starting idempotent database initialization…')
  const results = await Promise.all([
    runSeed('threat', () => seedThreatData()),
    runSeed('copilot', () => seedCopilotData()),
    runSeed('analytics', () => seedAnalyticsData()),
    runSeed('community', () => seedCommunityData()),
  ])
  console.log('[Seeds] Complete:', results.map((r) => `${r.name}:${r.skipped ? 'skip' : 'ok'}`).join(', '))
  return results
}

module.exports = { runAllSeeds }
