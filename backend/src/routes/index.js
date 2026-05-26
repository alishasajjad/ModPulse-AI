const express = require('express')
const { authenticate } = require('../middleware/auth')
const authRoutes = require('./authRoutes')
const moderationRoutes = require('./moderationRoutes')
const communityRoutes = require('./communityRoutes')
const threatRoutes = require('./threatRoutes')
const copilotRoutes = require('./copilotRoutes')
const analyticsRoutes = require('./analyticsRoutes')
const devvitRoutes = require('./devvitRoutes')
const notificationRoutes = require('./notificationRoutes')
const settingsRoutes = require('./settingsRoutes')
const redditRoutes = require('./redditRoutes')
const automationRoutes = require('./automationRoutes')
const osRoutes = require('./osRoutes')

const router = express.Router()

router.use('/devvit', devvitRoutes)
router.use('/auth', authRoutes)

router.use(authenticate)

router.use('/moderation', moderationRoutes)
router.use('/community', communityRoutes)
router.use('/threats', threatRoutes)
router.use('/copilot', copilotRoutes)
router.use('/analytics', analyticsRoutes)
router.use('/notifications', notificationRoutes)
router.use('/settings', settingsRoutes)
router.use('/reddit', redditRoutes)
router.use('/automation', automationRoutes)
router.use('/os', osRoutes)

module.exports = router
