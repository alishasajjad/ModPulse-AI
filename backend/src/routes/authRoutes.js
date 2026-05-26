const express = require('express')
const authController = require('../controllers/authController')
const redditAuthController = require('../controllers/redditAuthController')
const { authenticate } = require('../middleware/auth')
const { authLimiter } = require('../middleware/security')
const asyncHandler = require('../utils/asyncHandler')

const router = express.Router()

router.use(authLimiter)

router.post('/signup', asyncHandler(authController.signup))
router.post('/login', asyncHandler(authController.login))
router.post('/refresh', asyncHandler(authController.refresh))
router.post('/forgot-password', asyncHandler(authController.forgotPassword))
router.post('/reset-password', asyncHandler(authController.resetPassword))

router.get('/reddit', authenticate, asyncHandler(redditAuthController.startOAuth))
router.get('/reddit/callback', asyncHandler(redditAuthController.handleCallback))

router.use(authenticate)
router.post('/logout', asyncHandler(authController.logout))
router.get('/me', asyncHandler(authController.me))
router.patch('/me', asyncHandler(authController.updateMe))

module.exports = router
