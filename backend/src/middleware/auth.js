const jwt = require('jsonwebtoken')
const env = require('../config/env')
const User = require('../models/User')
const ApiError = require('../utils/ApiError')
const { hasPermission } = require('../utils/permissions')
const logger = require('../utils/logger')
const { effectiveRole, normalizeRole } = require('../utils/roleUtils')

const rbacOpts = () => ({
  demoMode: env.demoMode,
  authDisabled: env.authDisabled,
})

const rbacBypass = () => env.authDisabled || env.demoMode || env.devRelaxedRbac

const authenticate = async (req, res, next) => {
  if (env.authDisabled) {
    req.user = {
      _id: 'dev-user',
      role: 'super_admin',
      email: 'dev@modpulse.ai',
      toSafeJSON: () => ({
        id: 'dev-user',
        email: 'dev@modpulse.ai',
        displayName: 'Dev User',
        role: 'super_admin',
      }),
    }
    req.effectiveRole = 'super_admin'
    return next()
  }

  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) {
    return next(new ApiError(401, 'Authentication required'))
  }

  try {
    const token = header.slice(7)
    const payload = jwt.verify(token, env.jwtAccessSecret)
    const user = await User.findById(payload.sub)
    if (!user || !user.isActive) {
      return next(new ApiError(401, 'Invalid session'))
    }

    const role = effectiveRole(user, rbacOpts())
    req.user = user
    req.effectiveRole = role
    req.auth = { ...payload, role }

    if (env.nodeEnv === 'development') {
      logger.debug('auth.authenticated', {
        userId: user._id.toString(),
        path: req.originalUrl,
        effectiveRole: role,
      })
    }
    next()
  } catch {
    next(new ApiError(401, 'Invalid or expired access token'))
  }
}

const authorize =
  (...roles) =>
  (req, res, next) => {
    if (rbacBypass()) return next()
    if (!req.user) return next(new ApiError(401, 'Authentication required'))
    const role = req.effectiveRole ?? effectiveRole(req.user, rbacOpts())
    if (roles.length === 0 || roles.includes(role)) return next()
    logger.debug('auth.authorize_denied', { required: roles, actual: role })
    return next(new ApiError(403, 'Insufficient permissions'))
  }

const requirePermission = (permission) => (req, res, next) => {
  if (rbacBypass()) return next()
  if (!req.user) return next(new ApiError(401, 'Authentication required'))
  const role = req.effectiveRole ?? effectiveRole(req.user, rbacOpts())
  if (hasPermission(role, permission)) return next()
  return next(new ApiError(403, `Missing permission: ${permission}`))
}

module.exports = { authenticate, authorize, requirePermission }
