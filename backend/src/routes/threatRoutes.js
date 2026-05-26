const express = require('express')
const threatController = require('../controllers/threatController')
const alertController = require('../controllers/alertController')
const threatActionController = require('../controllers/threatActionController')
const { validateThreatQuery } = require('../middleware/validateThreat')
const asyncHandler = require('../utils/asyncHandler')

const router = express.Router()

router.get('/overview', validateThreatQuery, asyncHandler(threatController.getOverview))
router.get('/raids', validateThreatQuery, asyncHandler(threatController.getRaids))
router.get(
  '/high-risk-users',
  validateThreatQuery,
  asyncHandler(threatController.getHighRiskUsers),
)
router.get(
  '/suspicious-activity',
  validateThreatQuery,
  asyncHandler(threatController.getSuspiciousActivity),
)
router.get('/live-alerts', validateThreatQuery, asyncHandler(threatController.getLiveAlerts))
router.get('/alerts', validateThreatQuery, asyncHandler(alertController.listAlerts))
router.patch('/alerts/:alertId', asyncHandler(alertController.patchAlert))
router.get('/alerts/:alertId/incident', asyncHandler(alertController.getIncident))
router.post('/raids/:raidId/resolve', asyncHandler(threatActionController.resolveRaid))
router.post('/investigations', asyncHandler(threatActionController.investigateUser))
router.post('/spam/block', asyncHandler(threatActionController.blockSpam))
router.post('/notes', asyncHandler(threatActionController.addNote))
router.post('/lockdown', asyncHandler(threatActionController.lockdown))
router.patch('/alerts/:alertId/severity', asyncHandler(threatActionController.patchSeverity))

module.exports = router
