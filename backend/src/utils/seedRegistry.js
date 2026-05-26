const SystemMeta = require('../models/SystemMeta')

const seedKey = (name) => `seed:${name}:v1`

const isSeedComplete = async (name) => {
  const doc = await SystemMeta.findOne({ key: seedKey(name) }).lean()
  return Boolean(doc?.value?.completed)
}

const markSeedComplete = async (name, meta = {}) => {
  await SystemMeta.findOneAndUpdate(
    { key: seedKey(name) },
    {
      key: seedKey(name),
      value: { completed: true, ...meta },
      completedAt: new Date(),
    },
    { upsert: true, returnDocument: 'after' },
  )
}

const resetSeed = async (name) => {
  await SystemMeta.deleteOne({ key: seedKey(name) })
}

module.exports = { isSeedComplete, markSeedComplete, resetSeed, seedKey }
