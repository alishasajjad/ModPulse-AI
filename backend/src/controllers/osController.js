const raidSimulationService = require('../services/raidSimulationService')
const sandboxService = require('../services/sandboxService')
const reputationService = require('../services/reputationService')
const appealService = require('../services/appealService')
const copilotChatService = require('../services/copilotChatService')
const timelineReplayService = require('../services/timelineReplayService')
const lockdownStateService = require('../services/lockdownStateService')
const accuracyMetricsService = require('../services/accuracyMetricsService')
const ModerationLog = require('../models/ModerationLog')
const { generateToxicityHeatmap } = require('../utils/heatmapGenerator')

const startRaid = async (req, res) => {
  const data = await raidSimulationService.startRaidSimulation({
    ...req.body,
    moderatorId: req.user?.id || req.body.moderatorId,
    moderatorName: req.user?.displayName || req.body.moderatorName,
  })
  res.status(201).json({ success: true, data })
}

const stopRaid = async (req, res) => {
  const data = await raidSimulationService.stopRaidSimulation({
    simulationId: req.body.simulationId,
    moderatorId: req.user?.id,
    moderatorName: req.user?.displayName,
  })
  res.json({ success: true, data })
}

const resetRaid = async (req, res) => {
  const data = await raidSimulationService.resetRaidSimulation(req.body)
  res.json({ success: true, data })
}

const getRaidStatus = async (req, res) => {
  const data = await raidSimulationService.getRaidSimulationStatus()
  res.json({ success: true, data })
}

const getSandbox = async (req, res) => {
  const data = await sandboxService.getSandboxState()
  res.json({ success: true, data })
}

const createSandboxSubreddit = async (req, res) => {
  const data = await sandboxService.createSubreddit(req.body)
  res.status(201).json({ success: true, data })
}

const createSandboxUser = async (req, res) => {
  const data = await sandboxService.createUser(req.body)
  res.status(201).json({ success: true, data })
}

const createSandboxPost = async (req, res) => {
  const data = await sandboxService.createPost(req.body)
  res.status(201).json({ success: true, data })
}

const addSandboxComment = async (req, res) => {
  const data = await sandboxService.addComment(req.body)
  res.status(201).json({ success: true, data })
}

const moderateSandboxUser = async (req, res) => {
  const data = await sandboxService.moderateSandboxUser({
    ...req.body,
    moderatorId: req.user?.id,
  })
  res.json({ success: true, data })
}

const listReputations = async (req, res) => {
  const data = await reputationService.listReputations(req.query)
  res.json({ success: true, data })
}

const getHighRiskReputations = async (req, res) => {
  const data = await reputationService.getHighRiskUsers(req.query)
  res.json({ success: true, data })
}

const getUserReputation = async (req, res) => {
  const data = await reputationService.getReputation({
    username: req.params.username,
    subreddit: req.query.subreddit,
  })
  res.json({ success: true, data })
}

const copilotChat = async (req, res) => {
  const data = await copilotChatService.processCopilotMessage({
    ...req.body,
    moderatorId: req.user?.id || req.body.moderatorId,
    moderatorName: req.user?.displayName || req.body.moderatorName,
  })
  res.json({ success: true, data })
}

const getTimeline = async (req, res) => {
  const data = await timelineReplayService.getIncidentTimeline({
    incidentId: req.params.incidentId,
    type: req.query.type,
  })
  res.json({ success: true, data })
}

const listAppeals = async (req, res) => {
  const data = await appealService.listAppeals(req.query)
  res.json({ success: true, data })
}

const submitAppeal = async (req, res) => {
  const data = await appealService.submitAppeal(req.body)
  res.status(201).json({ success: true, data })
}

const resolveAppeal = async (req, res) => {
  const data = await appealService.resolveAppeal({
    appealId: req.params.appealId,
    ...req.body,
    moderatorId: req.user?.id,
    moderatorName: req.user?.displayName,
  })
  res.json({ success: true, data })
}

const getLockdown = async (req, res) => {
  const data = await lockdownStateService.getLockdownState(req.query.subreddit || 'all')
  res.json({ success: true, data })
}

const activateLockdown = async (req, res) => {
  const data = await lockdownStateService.activateLockdown({
    ...req.body,
    moderatorId: req.user?.id,
    moderatorName: req.user?.displayName,
  })
  res.json({ success: true, data })
}

const clearLockdown = async (req, res) => {
  const data = await lockdownStateService.clearLockdown({
    ...req.body,
    moderatorId: req.user?.id,
    moderatorName: req.user?.displayName,
  })
  res.json({ success: true, data })
}

const getAccuracy = async (req, res) => {
  const data = await accuracyMetricsService.getAccuracyMetrics(req.query)
  res.json({ success: true, data })
}

const getLiveMetrics = async (req, res) => {
  const since = new Date(Date.now() - 86400000)
  const logs = await ModerationLog.find({ createdAt: { $gte: since } })
    .sort({ createdAt: -1 })
    .limit(100)
    .lean()
  const heatmap = generateToxicityHeatmap(logs)
  const avgRisk =
    logs.length > 0
      ? logs.reduce((s, l) => s + (l.riskScore || 0), 0) / logs.length
      : 45
  res.json({
    success: true,
    data: {
      heatmap,
      trendingKeywords: ['spam', 'harassment', 'crypto', 'raid', 'threat'],
      communityHealthScore: Math.max(0, Math.min(100, Math.round(100 - avgRisk))),
      moderatorWorkload: Math.min(100, logs.length * 2),
      threatSeverityTrend: Math.round(avgRisk),
    },
  })
}

module.exports = {
  startRaid,
  stopRaid,
  resetRaid,
  getRaidStatus,
  getSandbox,
  createSandboxSubreddit,
  createSandboxUser,
  createSandboxPost,
  addSandboxComment,
  moderateSandboxUser,
  listReputations,
  getHighRiskReputations,
  getUserReputation,
  copilotChat,
  getTimeline,
  listAppeals,
  submitAppeal,
  resolveAppeal,
  getLockdown,
  activateLockdown,
  clearLockdown,
  getAccuracy,
  getLiveMetrics,
}
