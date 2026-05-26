export const ROLES = ['super_admin', 'moderator', 'analyst', 'viewer']

export const ROLE_RANK = { viewer: 0, analyst: 1, moderator: 2, super_admin: 3 }

const FULL_NAV_ROLES = new Set(['super_admin', 'moderator'])

export function normalizeRole(role) {
  if (!role || typeof role !== 'string') return null
  const key = role.trim().toLowerCase().replace(/-/g, '_').replace(/\s+/g, '_')
  if (ROLES.includes(key)) return key
  if (key === 'admin' || key === 'superadmin') return 'super_admin'
  if (key === 'mod') return 'moderator'
  return null
}

export function parseJwtRole(accessToken) {
  if (!accessToken) return null
  try {
    const part = accessToken.split('.')[1]
    if (!part) return null
    const json = atob(part.replace(/-/g, '+').replace(/_/g, '/'))
    const payload = JSON.parse(json)
    return normalizeRole(payload.role)
  } catch {
    return null
  }
}

export function resolveEffectiveRole(user, { accessToken, demoMode = false, authDisabled = false } = {}) {
  if (authDisabled || demoMode) return 'super_admin'
  const fromUser = normalizeRole(user?.role)
  if (fromUser) return fromUser
  const fromJwt = parseJwtRole(accessToken)
  if (fromJwt) return fromJwt
  return 'moderator'
}

export function hydrateUser(user, options = {}) {
  if (!user) return null
  const role = resolveEffectiveRole(user, options)
  return { ...user, role }
}

export function filterNavByRole(items, role = 'viewer', options = {}) {
  const effective = resolveEffectiveRole({ role }, options)
  if (FULL_NAV_ROLES.has(effective)) return items
  const rank = ROLE_RANK[effective] ?? 0
  return items.filter((item) => rank >= (ROLE_RANK[item.minRole] ?? 0))
}

export function hasMinRole(userRole, minRole, options = {}) {
  const effective = resolveEffectiveRole({ role: userRole }, options)
  return (ROLE_RANK[effective] ?? 0) >= (ROLE_RANK[normalizeRole(minRole)] ?? 0)
}

export function debugRole(context, payload) {
  if (import.meta.env.DEV) {
    console.debug(`[ModPulse RBAC] ${context}`, payload)
  }
}
