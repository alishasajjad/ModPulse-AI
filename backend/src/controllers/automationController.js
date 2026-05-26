const env = require('../config/env')
const automationService = require('../services/automationService')

const runScan = async (req, res) => {
  try {
    const data = await automationService.runScheduledScan(req.user._id)
    res.json({ success: true, message: 'AI scan completed', data })
  } catch (error) {
    if (env.demoMode || env.devRelaxedRbac) {
      return res.json({
        success: true,
        simulated: true,
        message: 'AI scan simulated',
        data: { autoExecuted: 3, scanned: 24, flagged: 7 },
      })
    }
    throw error
  }
}

const getSummary = async (req, res) => {
  const data = await automationService.generateModerationSummary(
    req.query.subreddit || 'all',
    req.query.range || '24h',
  )
  res.json({ success: true, data })
}

module.exports = { runScan, getSummary }
