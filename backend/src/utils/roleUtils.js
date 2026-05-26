const ROLES = ['super_admin', 'moderator', 'analyst', 'viewer']

const ROLE_RANK = { viewer: 0, analyst: 1, moderator: 2, super_admin: 3 }

const normalizeRole = (role) => {
  if (!role || typeof role !== 'string') return null
  const key = role.trim().toLowerCase().replace(/-/g, '_').replace(/\s+/g, '_')
  if (ROLES.includes(key)) return key
  if (key === 'admin' || key === 'superadmin') return 'super_admin'
  if (key === 'mod') return 'moderator'
  return null
}

const effectiveRole = (user, options = {}) => {
  const { demoMode = false, authDisabled = false } = options
  if (authDisabled || demoMode) return 'super_admin'
  return normalizeRole(user?.role) || 'moderator'
}

const hasMinRole = (userRole, minRole, options = {}) => {
  const rank = ROLE_RANK[effectiveRole({ role: userRole }, options)] ?? 0
  const min = ROLE_RANK[normalizeRole(minRole)] ?? 0
  return rank >= min
}

module.exports = {
  ROLES,
  ROLE_RANK,
  normalizeRole,
  effectiveRole,
  hasMinRole,
}
