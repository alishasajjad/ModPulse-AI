const aiProviderHealthService = require('../services/aiProviderHealthService')

const getConnectivity = async (req, res) => {
  const data = await aiProviderHealthService.testConnectivity()
  res.json({ success: true, data })
}

const getHealth = async (req, res) => {
  const data = await aiProviderHealthService.getProviderHealth()
  res.json({ success: true, data })
}

const probe = async (req, res) => {
  const text = req.body?.text || 'connectivity probe'
  const data = await aiProviderHealthService.probeAnalysis(text)
  res.json({ success: true, data })
}

module.exports = { getConnectivity, getHealth, probe }
