const request = require('supertest')
const app = require('../src/app')

describe('Health endpoints', () => {
  it('GET /health returns success', async () => {
    const res = await request(app).get('/health')
    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    expect(res.body.version).toBe('2.0.0')
  })

  it('GET /metrics returns system metrics', async () => {
    const res = await request(app).get('/metrics')
    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    expect(res.body.data).toHaveProperty('memory')
  })

  it('GET / returns API info', async () => {
    const res = await request(app).get('/')
    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
  })
})
