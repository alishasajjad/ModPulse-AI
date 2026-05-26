const PlatformSettings = require('../models/PlatformSettings')

const getOrCreate = async (userId) => {
  let settings = await PlatformSettings.findOne({ userId })
  if (!settings) {
    settings = await PlatformSettings.create({ userId })
  }
  return settings
}

const updateSettings = async (userId, patch) => {
  const settings = await PlatformSettings.findOneAndUpdate(
    { userId },
    { $set: patch },
    { upsert: true, returnDocument: 'after' },
  )
  return settings
}

module.exports = { getOrCreate, updateSettings }
