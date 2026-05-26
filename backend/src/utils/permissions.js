const ROLES = ['super_admin', 'moderator', 'analyst', 'viewer']

const ROLE_PERMISSIONS = {
  super_admin: ['*'],
  moderator: [
    'moderation.*',
    'copilot.*',
    'threats.*',
    'alerts.*',
    'community.read',
    'analytics.read',
    'settings.read',
    'settings.write',
    'reddit.*',
    'notifications.*',
    'automation.*',
  ],
  analyst: [
    'analytics.*',
    'community.*',
    'threats.read',
    'moderation.read',
    'reports.*',
    'notifications.read',
    'settings.read',
  ],
  viewer: [
    'dashboard.read',
    'analytics.read',
    'community.read',
    'threats.read',
    'notifications.read',
  ],
}

const matchPermission = (granted, required) => {
  if (granted === '*') return true
  if (granted === required) return true
  if (granted.endsWith('.*')) {
    const prefix = granted.slice(0, -2)
    return required === prefix || required.startsWith(`${prefix}.`)
  }
  return false
}

const hasPermission = (role, permission) => {
  const grants = ROLE_PERMISSIONS[role] || []
  return grants.some((g) => matchPermission(g, permission))
}

const canAccessRoute = (role, routeKey) => hasPermission(role, routeKey)

module.exports = { ROLES, ROLE_PERMISSIONS, hasPermission, canAccessRoute }
