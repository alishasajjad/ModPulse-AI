const express = require('express')
const osController = require('../controllers/osController')
const asyncHandler = require('../utils/asyncHandler')

const router = express.Router()

router.post('/raid/start', asyncHandler(osController.startRaid))
router.post('/raid/stop', asyncHandler(osController.stopRaid))
router.post('/raid/reset', asyncHandler(osController.resetRaid))
router.get('/raid/status', asyncHandler(osController.getRaidStatus))

router.get('/sandbox', asyncHandler(osController.getSandbox))
router.post('/sandbox/subreddits', asyncHandler(osController.createSandboxSubreddit))
router.post('/sandbox/users', asyncHandler(osController.createSandboxUser))
router.post('/sandbox/posts', asyncHandler(osController.createSandboxPost))
router.post('/sandbox/comments', asyncHandler(osController.addSandboxComment))
router.post('/sandbox/moderate', asyncHandler(osController.moderateSandboxUser))

router.get('/reputation', asyncHandler(osController.listReputations))
router.get('/reputation/high-risk', asyncHandler(osController.getHighRiskReputations))
router.get('/reputation/:username', asyncHandler(osController.getUserReputation))

router.post('/copilot/chat', asyncHandler(osController.copilotChat))

router.get('/timeline/:incidentId', asyncHandler(osController.getTimeline))

router.get('/appeals', asyncHandler(osController.listAppeals))
router.post('/appeals', asyncHandler(osController.submitAppeal))
router.patch('/appeals/:appealId', asyncHandler(osController.resolveAppeal))

router.get('/lockdown', asyncHandler(osController.getLockdown))
router.post('/lockdown/activate', asyncHandler(osController.activateLockdown))
router.post('/lockdown/clear', asyncHandler(osController.clearLockdown))

router.get('/accuracy', asyncHandler(osController.getAccuracy))
router.get('/live-metrics', asyncHandler(osController.getLiveMetrics))

module.exports = router
