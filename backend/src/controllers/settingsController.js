const settingsService = require('../services/settingsService')

const getSettings = async (req, res) => {
  const data = await settingsService.getOrCreate(req.user._id)
  res.json({ success: true, data })
}

const updateSettings = async (req, res) => {
  const data = await settingsService.updateSettings(req.user._id, req.body)
  res.json({ success: true, message: 'Settings saved', data })
}

module.exports = { getSettings, updateSettings }
