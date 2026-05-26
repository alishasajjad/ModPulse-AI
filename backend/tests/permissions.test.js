const { hasPermission, ROLES } = require('../src/utils/permissions')

describe('RBAC permissions', () => {
  it('super_admin has wildcard access', () => {
    expect(hasPermission('super_admin', 'copilot.delete')).toBe(true)
  })

  it('viewer cannot execute moderation writes', () => {
    expect(hasPermission('viewer', 'moderation.write')).toBe(false)
    expect(hasPermission('viewer', 'analytics.read')).toBe(true)
  })

  it('moderator can use copilot', () => {
    expect(hasPermission('moderator', 'copilot.queue')).toBe(true)
  })

  it('exports all roles', () => {
    expect(ROLES).toContain('analyst')
  })
})
