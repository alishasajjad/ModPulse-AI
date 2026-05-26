const crypto = require('crypto')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const env = require('../config/env')
const User = require('../models/User')
const RefreshToken = require('../models/RefreshToken')
const { createAuditLog } = require('./auditService')
const logger = require('../utils/logger')
const { effectiveRole, normalizeRole } = require('../utils/roleUtils')

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex')

const signAccessToken = (user) => {
  const role = effectiveRole(user, { demoMode: env.demoMode, authDisabled: env.authDisabled })
  return jwt.sign(
    { sub: user._id.toString(), role, email: user.email },
    env.jwtAccessSecret,
    { expiresIn: env.jwtAccessExpires },
  )
}

const signRefreshToken = (user) =>
  jwt.sign({ sub: user._id.toString(), type: 'refresh' }, env.jwtRefreshSecret, {
    expiresIn: env.jwtRefreshExpires,
  })

const storeRefreshToken = async (userId, token, meta = {}) => {
  const decoded = jwt.decode(token)
  await RefreshToken.create({
    userId,
    tokenHash: hashToken(token),
    expiresAt: new Date(decoded.exp * 1000),
    userAgent: meta.userAgent,
    ipAddress: meta.ipAddress,
  })
}

const signup = async ({ email, password, displayName, role }) => {
  const existing = await User.findOne({ email: email.toLowerCase() })
  if (existing) {
    const err = new Error('Email already registered')
    err.statusCode = 409
    throw err
  }

  const passwordHash = await bcrypt.hash(password, env.bcryptRounds)
  const userCount = await User.countDocuments()
  const user = await User.create({
    email: email.toLowerCase(),
    passwordHash,
    displayName: displayName || email.split('@')[0],
    role: userCount === 0 ? 'super_admin' : role || 'viewer',
  })

  await createAuditLog({
    entityType: 'moderation',
    entityId: user._id,
    action: 'user_signup',
    actorId: user._id,
    actorName: user.displayName,
    message: `New account: ${user.email}`,
  })

  return issueTokens(user, {})
}

const login = async ({ email, password }, meta = {}) => {
  const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash')
  if (!user || !user.isActive) {
    const err = new Error('Invalid credentials')
    err.statusCode = 401
    throw err
  }

  const valid = await bcrypt.compare(password, user.passwordHash)
  if (!valid) {
    const err = new Error('Invalid credentials')
    err.statusCode = 401
    throw err
  }

  const adminEmail = env.defaultAdminEmail.toLowerCase()
  if (user.email === adminEmail && user.role !== 'super_admin') {
    const previousRole = user.role
    user.role = 'super_admin'
    logger.info('auth.login_admin_promoted', { email: user.email, previousRole })
  }

  user.lastLoginAt = new Date()
  user.lastActiveAt = new Date()
  user.isOnline = true
  await user.save()

  await createAuditLog({
    entityType: 'moderation',
    entityId: user._id,
    action: 'user_login',
    actorId: user._id,
    actorName: user.displayName,
  })

  return issueTokens(user, meta)
}

const toAuthUserJSON = (user) => {
  const safe = user.toSafeJSON()
  safe.role = effectiveRole(user, { demoMode: env.demoMode, authDisabled: env.authDisabled })
  return safe
}

const issueTokens = async (user, meta) => {
  const accessToken = signAccessToken(user)
  const refreshToken = signRefreshToken(user)
  await storeRefreshToken(user._id, refreshToken, meta)
  const authUser = toAuthUserJSON(user)
  logger.debug('auth.tokens_issued', {
    userId: user._id.toString(),
    email: user.email,
    dbRole: user.role,
    effectiveRole: authUser.role,
    demoMode: env.demoMode,
  })
  return {
    user: authUser,
    accessToken,
    refreshToken,
    expiresIn: env.jwtAccessExpires,
  }
}

const refresh = async (refreshToken, meta = {}) => {
  let payload
  try {
    payload = jwt.verify(refreshToken, env.jwtRefreshSecret)
  } catch {
    const err = new Error('Invalid refresh token')
    err.statusCode = 401
    throw err
  }

  const stored = await RefreshToken.findOne({
    tokenHash: hashToken(refreshToken),
    revokedAt: null,
  })
  if (!stored || stored.expiresAt < new Date()) {
    const err = new Error('Refresh token expired or revoked')
    err.statusCode = 401
    throw err
  }

  const user = await User.findById(payload.sub)
  if (!user || !user.isActive) {
    const err = new Error('User not found')
    err.statusCode = 401
    throw err
  }

  stored.revokedAt = new Date()
  await stored.save()

  return issueTokens(user, meta)
}

const logout = async (refreshToken, userId) => {
  if (refreshToken) {
    await RefreshToken.updateOne(
      { tokenHash: hashToken(refreshToken) },
      { revokedAt: new Date() },
    )
  }
  if (userId) {
    await User.findByIdAndUpdate(userId, { isOnline: false, lastActiveAt: new Date() })
  }
  return { success: true }
}

const forgotPassword = async (email) => {
  const user = await User.findOne({ email: email.toLowerCase() })
  if (!user) return { message: 'If that email exists, a reset link was sent' }

  const resetToken = crypto.randomBytes(32).toString('hex')
  user.passwordResetToken = hashToken(resetToken)
  user.passwordResetExpires = new Date(Date.now() + 3600_000)
  await user.save()

  const resetUrl = `${env.modpulsePublicUrl}/reset-password?token=${resetToken}`

  return {
    message: 'If that email exists, a reset link was sent',
    ...(env.nodeEnv === 'development' ? { resetToken, resetUrl } : {}),
  }
}

const resetPassword = async (token, newPassword) => {
  const user = await User.findOne({
    passwordResetToken: hashToken(token),
    passwordResetExpires: { $gt: new Date() },
  }).select('+passwordResetToken +passwordResetExpires')

  if (!user) {
    const err = new Error('Invalid or expired reset token')
    err.statusCode = 400
    throw err
  }

  user.passwordHash = await bcrypt.hash(newPassword, env.bcryptRounds)
  user.passwordResetToken = undefined
  user.passwordResetExpires = undefined
  await user.save()

  await RefreshToken.updateMany({ userId: user._id, revokedAt: null }, { revokedAt: new Date() })

  return { message: 'Password updated successfully' }
}

const getProfile = async (userId) => {
  const user = await User.findById(userId)
  if (!user) {
    const err = new Error('User not found')
    err.statusCode = 404
    throw err
  }
  const profile = toAuthUserJSON(user)
  logger.debug('auth.profile', {
    userId: userId.toString(),
    dbRole: user.role,
    effectiveRole: profile.role,
  })
  return profile
}

const updateProfile = async (userId, updates) => {
  const allowed = ['displayName', 'avatarUrl', 'preferences']
  const patch = {}
  for (const key of allowed) {
    if (updates[key] !== undefined) patch[key] = updates[key]
  }
  const user = await User.findByIdAndUpdate(userId, patch, { returnDocument: 'after' })
  return user.toSafeJSON()
}

const ensureDefaultAdmin = async () => {
  const email = env.defaultAdminEmail.toLowerCase()
  let user = await User.findOne({ email })

  if (!user) {
    const count = await User.countDocuments()
    if (count > 0) return null

    const passwordHash = await bcrypt.hash(env.defaultAdminPassword, env.bcryptRounds)
    user = await User.create({
      email,
      passwordHash,
      displayName: 'Super Admin',
      role: 'super_admin',
      isEmailVerified: true,
    })
    logger.info('auth.default_admin_created', { email })
    return user
  }

  if (user.role !== 'super_admin') {
    const previousRole = user.role
    user.role = 'super_admin'
    await user.save()
    logger.info('auth.default_admin_promoted', { email, previousRole })
  }

  return user
}

module.exports = {
  signup,
  login,
  refresh,
  logout,
  forgotPassword,
  resetPassword,
  getProfile,
  updateProfile,
  ensureDefaultAdmin,
  signAccessToken,
}
