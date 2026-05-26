const { normalizeRole, effectiveRole, hasMinRole } = require('../src/utils/roleUtils')

describe('roleUtils', () => {
  it('normalizes role aliases', () => {
    expect(normalizeRole('Super-Admin')).toBe('super_admin')
    expect(normalizeRole('MOD')).toBe('moderator')
  })

  it('elevates to super_admin in demo mode', () => {
    expect(effectiveRole({ role: 'viewer' }, { demoMode: true })).toBe('super_admin')
  })

  it('moderator satisfies moderator min role', () => {
    expect(hasMinRole('moderator', 'moderator')).toBe(true)
    expect(hasMinRole('viewer', 'moderator')).toBe(false)
  })
})
