const express = require('express')
const automationController = require('../controllers/automationController')
const { authorize } = require('../middleware/auth')
const asyncHandler = require('../utils/asyncHandler')

const router = express.Router()

router.post('/scan', authorize('super_admin', 'moderator'), asyncHandler(automationController.runScan))
router.get('/summary', asyncHandler(automationController.getSummary))

module.exports = router
