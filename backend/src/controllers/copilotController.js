const copilotService = require('../services/copilotService')
const ApiError = require('../utils/ApiError')

const getQueue = async (req, res) => {
  const data = await copilotService.getQueue({
    subreddit: req.query.subreddit || 'all',
    limit: parseInt(req.query.limit, 10) || 50,
    status: req.query.status,
  })
  res.json({ success: true, data })
}

const getReports = async (req, res) => {
  const data = await copilotService.getReports({
    subreddit: req.query.subreddit || 'all',
    range: req.query.range || '24h',
    limit: parseInt(req.query.limit, 10) || 30,
  })
  res.json({ success: true, data })
}

const getRecommendations = async (req, res) => {
  const data = await copilotService.getRecommendations({
    subreddit: req.query.subreddit || 'all',
  })
  res.json({ success: true, data })
}

const getActions = async (req, res) => {
  const data = await copilotService.getActions({
    limit: parseInt(req.query.limit, 10) || 30,
    subreddit: req.query.subreddit,
  })
  res.json({ success: true, data })
}

const postAction = async (req, res) => {
  const { actionType, queueId } = req.body
  if (!actionType) throw new ApiError(400, 'actionType is required')

  const data = await copilotService.postAction(req.body)
  res.status(201).json({
    success: true,
    message: `${actionType} executed${queueId ? ` for queue ${queueId}` : ''}`,
    data,
  })
}

const getWorkload = async (req, res) => {
  const data = await copilotService.getWorkload()
  res.json({ success: true, data })
}

const getInsights = async (req, res) => {
  const data = await copilotService.getInsights({
    subreddit: req.query.subreddit || 'all',
    range: req.query.range || '24h',
  })
  res.json({ success: true, data })
}

module.exports = {
  getQueue,
  getReports,
  getRecommendations,
  getActions,
  postAction,
  getWorkload,
  getInsights,
}
