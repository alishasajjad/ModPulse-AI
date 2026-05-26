const express = require('express')
const devvitController = require('../controllers/devvitController')
const { devvitAuth } = require('../middleware/devvitAuth')
const { devvitRateLimit } = require('../middleware/devvitRateLimit')
const asyncHandler = require('../utils/asyncHandler')
const env = require('../config/env')

const router = express.Router()

router.use(devvitAuth)
router.use(devvitRateLimit)

router.get('/status', asyncHandler(devvitController.getStatus))
router.get('/installations', asyncHandler(devvitController.listInstallations))

router.post('/install', asyncHandler(devvitController.install))
router.post('/uninstall', asyncHandler(devvitController.uninstall))
router.delete('/install/:subreddit', asyncHandler(devvitController.uninstall))

router.post('/events', asyncHandler(devvitController.ingestEvent))
router.post('/events/sync', asyncHandler(devvitController.ingestEventSync))
router.post('/actions/sync', asyncHandler(devvitController.syncModAction))

if (env.nodeEnv !== 'production' || env.devvitAllowMock) {
  router.post('/mock/simulate', asyncHandler(devvitController.simulateMock))
}

module.exports = router
