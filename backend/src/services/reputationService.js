const UserReputation = require('../models/UserReputation')
const { getIO } = require('../config/ioRegistry')

const emitReputation = (payload) => {
  const io = getIO()
  if (!io) return
  io.to('threat-dashboard').emit('user:reputation-updated', {
    ...payload,
    timestamp: new Date().toISOString(),
  })
}

const updateReputationFromAction = async ({
  username,
  subreddit = 'all',
  action = 'Review',
  riskScore = 50,
}) => {
  if (!username) return null

  const existing = await UserReputation.findOne({ username, subreddit }).lean()
  const toxicityDelta = riskScore >= 70 ? 8 : riskScore >= 50 ? 4 : 1
  const actionDelta = ['Remove', 'Ban', 'Mute'].includes(action) ? 12 : action === 'Warn' ? 6 : 2

  const trustScore = Math.max(0, Math.min(100, (existing?.trustScore ?? 75) - toxicityDelta))
  const banRisk = Math.min(100, (existing?.banRisk ?? 10) + actionDelta)
  const spamProbability = Math.min(
    100,
    (existing?.spamProbability ?? 5) + (action === 'Remove' && riskScore > 60 ? 5 : 1),
  )
  const toxicityHistory = (existing?.toxicityHistory ?? 0) + 1
  const previousActions = (existing?.previousActions ?? 0) + 1
  const isHighRisk = banRisk >= 70 || trustScore <= 25

  const rep = await UserReputation.findOneAndUpdate(
    { username, subreddit },
    {
      $set: {
        trustScore,
        banRisk,
        spamProbability,
        toxicityHistory,
        previousActions,
        isHighRisk,
      },
      $push: {
        riskTrend: {
          $each: [{ at: new Date(), score: banRisk }],
          $slice: -30,
        },
      },
    },
    { upsert: true, returnDocument: 'after' },
  ).lean()

  emitReputation(rep)
  return rep
}

const getHighRiskUsers = async ({ subreddit = 'all', limit = 20 } = {}) => {
  const query = { isHighRisk: true }
  if (subreddit && subreddit !== 'all') query.subreddit = subreddit
  return UserReputation.find(query).sort({ banRisk: -1 }).limit(limit).lean()
}

const getReputation = async ({ username, subreddit = 'all' }) => {
  return UserReputation.findOne({ username, subreddit }).lean()
}

const listReputations = async ({ limit = 30 } = {}) => {
  return UserReputation.find().sort({ banRisk: -1 }).limit(limit).lean()
}

module.exports = {
  updateReputationFromAction,
  getHighRiskUsers,
  getReputation,
  listReputations,
}
