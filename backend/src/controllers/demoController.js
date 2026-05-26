const demoModeService = require('../services/demoModeService')
const { authorize } = require('../middleware/auth')

const getStatus = async (req, res) => {
  res.json({
    success: true,
    data: { demoMode: demoModeService.isDemoMode() },
  })
}

const seed = async (req, res) => {
  const data = await demoModeService.seedDemoPresentation()
  res.json({ success: true, message: 'Demo data ready', data })
}

const startTraffic = async (req, res) => {
  demoModeService.startDemoTraffic()
  res.json({ success: true, message: 'Demo traffic generator started' })
}

const stopTraffic = async (req, res) => {
  demoModeService.stopDemoTraffic()
  res.json({ success: true, message: 'Demo traffic stopped' })
}

module.exports = { getStatus, seed, startTraffic, stopTraffic }
