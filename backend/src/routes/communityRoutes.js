const express = require('express')
const communityController = require('../controllers/communityController')
const communityActionController = require('../controllers/communityActionController')
const { validateCommunityQuery } = require('../middleware/validateCommunity')
const asyncHandler = require('../utils/asyncHandler')

const router = express.Router()

router.get(
  '/insights',
  validateCommunityQuery,
  asyncHandler(communityController.getInsights),
)

router.get(
  '/mood',
  validateCommunityQuery,
  asyncHandler(communityController.getMood),
)

router.post('/refresh', validateCommunityQuery, asyncHandler(communityActionController.refresh))
router.post('/snapshot', asyncHandler(communityActionController.snapshot))
router.post('/compare', asyncHandler(communityActionController.compare))
router.post('/recalculate', asyncHandler(communityActionController.recalculate))
router.get('/export', validateCommunityQuery, asyncHandler(communityActionController.exportReport))

module.exports = router
