import { describe, it, expect } from 'vitest'
import { filterNavByRole, hydrateUser, resolveEffectiveRole } from '@/utils/roles'
import { navItems } from '@/data/navigation'

describe('roles', () => {
  it('shows full nav for super_admin', () => {
    expect(filterNavByRole(navItems, 'super_admin').length).toBe(navItems.length)
  })

  it('shows full nav for moderator', () => {
    expect(filterNavByRole(navItems, 'moderator').length).toBe(navItems.length)
  })

  it('viewer only sees dashboard and notifications', () => {
    const items = filterNavByRole(navItems, 'viewer')
    expect(items.map((i) => i.id)).toEqual(['dashboard', 'notifications'])
  })

  it('hydrates missing role from JWT', () => {
    const payload = btoa(JSON.stringify({ sub: '1', role: 'super_admin' }))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '')
    const user = hydrateUser({ email: 'a@a.com' }, { accessToken: `h.${payload}.s` })
    expect(user.role).toBe('super_admin')
  })

  it('demo mode forces super_admin', () => {
    expect(resolveEffectiveRole({ role: 'viewer' }, { demoMode: true })).toBe('super_admin')
  })
})
