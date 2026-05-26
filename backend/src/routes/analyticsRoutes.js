const express = require('express')
const analyticsController = require('../controllers/analyticsController')
const analyticsActionController = require('../controllers/analyticsActionController')
const { validateAnalyticsQuery } = require('../middleware/validateAnalytics')
const asyncHandler = require('../utils/asyncHandler')

const router = express.Router()

router.get('/dashboard', validateAnalyticsQuery, asyncHandler(analyticsController.getDashboard))
router.get('/summary', validateAnalyticsQuery, asyncHandler(analyticsController.getSummary))
router.get('/heatmaps', validateAnalyticsQuery, asyncHandler(analyticsController.getHeatmaps))
router.get('/trends', validateAnalyticsQuery, asyncHandler(analyticsController.getTrends))
router.get('/moderators', validateAnalyticsQuery, asyncHandler(analyticsController.getModerators))
router.get(
  '/community-growth',
  validateAnalyticsQuery,
  asyncHandler(analyticsController.getCommunityGrowth),
)
router.get('/activity', validateAnalyticsQuery, asyncHandler(analyticsController.getActivity))
router.get('/ai-insights', validateAnalyticsQuery, asyncHandler(analyticsController.getAIInsights))
router.get('/performance', validateAnalyticsQuery, asyncHandler(analyticsController.getPerformance))
router.post('/snapshot', asyncHandler(analyticsActionController.snapshot))
router.post('/refresh', validateAnalyticsQuery, asyncHandler(analyticsActionController.refresh))
router.get('/export', validateAnalyticsQuery, asyncHandler(analyticsActionController.exportReport))

module.exports = router
