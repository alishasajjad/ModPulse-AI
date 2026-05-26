const express = require('express')
const copilotController = require('../controllers/copilotController')
const { validateCopilotQuery, validateCopilotAction } = require('../middleware/validateCopilot')
const asyncHandler = require('../utils/asyncHandler')

const router = express.Router()

router.get('/queue', validateCopilotQuery, asyncHandler(copilotController.getQueue))
router.get('/reports', validateCopilotQuery, asyncHandler(copilotController.getReports))
router.get(
  '/recommendations',
  validateCopilotQuery,
  asyncHandler(copilotController.getRecommendations),
)
router.get('/actions', validateCopilotQuery, asyncHandler(copilotController.getActions))
router.post('/actions', validateCopilotAction, asyncHandler(copilotController.postAction))
router.get('/workload', validateCopilotQuery, asyncHandler(copilotController.getWorkload))
router.get('/insights', validateCopilotQuery, asyncHandler(copilotController.getInsights))

module.exports = router
