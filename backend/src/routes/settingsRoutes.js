const express = require('express')
const settingsController = require('../controllers/settingsController')
const { authorize } = require('../middleware/auth')
const asyncHandler = require('../utils/asyncHandler')

const router = express.Router()

router.get('/', asyncHandler(settingsController.getSettings))
router.patch('/', authorize('super_admin', 'moderator'), asyncHandler(settingsController.updateSettings))

module.exports = router
