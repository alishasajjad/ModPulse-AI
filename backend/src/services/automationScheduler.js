const User = require('../models/User')
const { runScheduledScan } = require('./automationService')

let timer = null

const startAutomationScheduler = (intervalMs = 300_000) => {
  if (timer) return
  timer = setInterval(async () => {
    try {
      const moderators = await User.find({
        role: { $in: ['super_admin', 'moderator'] },
        isActive: true,
      })
        .select('_id')
        .limit(20)
        .lean()

      for (const mod of moderators) {
        await runScheduledScan(mod._id)
      }
    } catch (err) {
      console.warn('[Automation] Scheduled scan error:', err.message)
    }
  }, intervalMs)
}

const stopAutomationScheduler = () => {
  if (timer) clearInterval(timer)
  timer = null
}

module.exports = { startAutomationScheduler, stopAutomationScheduler }
