const express = require('express')
const demoController = require('../controllers/demoController')
const { authenticate, authorize } = require('../middleware/auth')
const asyncHandler = require('../utils/asyncHandler')

const router = express.Router()

router.get('/status', asyncHandler(demoController.getStatus))
router.use(authenticate)
router.post('/seed', authorize('super_admin', 'moderator'), asyncHandler(demoController.seed))
router.post('/traffic/start', authorize('super_admin'), asyncHandler(demoController.startTraffic))
router.post('/traffic/stop', authorize('super_admin'), asyncHandler(demoController.stopTraffic))

module.exports = router
