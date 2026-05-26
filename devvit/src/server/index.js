/**
 * ModPulse AI — Devvit Web server (bundled to CommonJS for Reddit runtime).
 */
const express = require('express')
const { registerTriggers } = require('./triggers')

const app = express()
app.use(express.json({ limit: '2mb' }))

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    app: 'modpulse-ai-devvit',
    timestamp: new Date().toISOString(),
  })
})

registerTriggers(app)

app.use((err, req, res, next) => {
  console.error('[Devvit Server]', err.message)
  res.status(500).json({ status: 'error', message: err.message })
})

const port = process.env.PORT || 0
if (require.main === module) {
  app.listen(port, () => console.log(`ModPulse Devvit server listening`))
}

module.exports = app
