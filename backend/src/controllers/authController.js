const authService = require('../services/authService')
const ApiError = require('../utils/ApiError')

const signup = async (req, res) => {
  const { email, password, displayName } = req.body
  if (!email || !password) throw new ApiError(400, 'Email and password are required')
  if (password.length < 8) throw new ApiError(400, 'Password must be at least 8 characters')

  const data = await authService.signup({ email, password, displayName })
  res.status(201).json({ success: true, message: 'Account created', data })
}

const login = async (req, res) => {
  const { email, password } = req.body
  if (!email || !password) throw new ApiError(400, 'Email and password are required')

  const data = await authService.login(
    { email, password },
    { userAgent: req.headers['user-agent'], ipAddress: req.ip },
  )
  res.json({ success: true, message: 'Logged in', data })
}

const refresh = async (req, res) => {
  const token = req.body.refreshToken || req.cookies?.refreshToken
  if (!token) throw new ApiError(400, 'Refresh token required')

  const data = await authService.refresh(token, {
    userAgent: req.headers['user-agent'],
    ipAddress: req.ip,
  })
  res.json({ success: true, data })
}

const logout = async (req, res) => {
  await authService.logout(req.body.refreshToken, req.user?._id)
  res.json({ success: true, message: 'Logged out' })
}

const forgotPassword = async (req, res) => {
  const data = await authService.forgotPassword(req.body.email)
  res.json({ success: true, ...data })
}

const resetPassword = async (req, res) => {
  const { token, password } = req.body
  if (!token || !password) throw new ApiError(400, 'Token and password required')
  const data = await authService.resetPassword(token, password)
  res.json({ success: true, ...data })
}

const me = async (req, res) => {
  const data = await authService.getProfile(req.user._id)
  res.json({ success: true, data })
}

const updateMe = async (req, res) => {
  const data = await authService.updateProfile(req.user._id, req.body)
  res.json({ success: true, message: 'Profile updated', data })
}

module.exports = {
  signup,
  login,
  refresh,
  logout,
  forgotPassword,
  resetPassword,
  me,
  updateMe,
}
