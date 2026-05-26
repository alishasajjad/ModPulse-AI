const { stripXss } = require('../src/middleware/security')
const mongoSanitize = require('mongo-sanitize')

describe('Security sanitization', () => {
  it('strips script tags from strings', () => {
    const input = 'hello<script>alert(1)</script>world'
    expect(stripXss(input)).not.toContain('<script>')
  })

  it('mongo-sanitize removes $ operators', () => {
    const malicious = { $gt: '' }
    const clean = mongoSanitize(malicious)
    expect(clean.$gt).toBeUndefined()
  })
})
