const express = require('express')
const moderationController = require('../controllers/moderationController')
const aiHealthController = require('../controllers/aiHealthController')
const { validateAnalyzeComment } = require('../middleware/validateModeration')
const asyncHandler = require('../utils/asyncHandler')

const router = express.Router()

router.post(
  '/analyze',
  validateAnalyzeComment,
  asyncHandler(moderationController.analyzeComment),
)

router.get('/logs', asyncHandler(moderationController.getLogs))
router.get('/logs/:id', asyncHandler(moderationController.getLogById))
router.patch('/logs/:id', asyncHandler(moderationController.patchLog))
router.post('/logs/:id/rerun', asyncHandler(moderationController.rerunLog))
router.post('/notes', asyncHandler(moderationController.addNote))
router.get('/history', asyncHandler(moderationController.getHistory))
router.get('/ai/connectivity', asyncHandler(aiHealthController.getConnectivity))
router.get('/ai/health', asyncHandler(aiHealthController.getHealth))
router.post('/ai/probe', asyncHandler(aiHealthController.probe))

module.exports = router
