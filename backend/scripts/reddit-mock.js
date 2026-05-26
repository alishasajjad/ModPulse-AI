/**
 * Simulate Reddit events against local ModPulse backend.
 * Usage: npm run reddit:mock
 */
require('dotenv').config()
const axios = require('axios')

const baseURL = process.env.MODPULSE_API_URL || 'http://localhost:5000'
const apiKey = process.env.DEVVIT_API_KEY || ''

const run = async () => {
  const headers = { 'Content-Type': 'application/json' }
  if (apiKey) headers['X-ModPulse-Devvit-Key'] = apiKey

  const res = await axios.post(
    `${baseURL}/api/devvit/mock/simulate`,
    { subreddit: 'r/gaming', count: 6, types: ['comment', 'post', 'report', 'mod'] },
    { headers },
  )
  console.log('Mock simulation queued:', res.data)
}

run().catch((e) => {
  console.error(e.response?.data || e.message)
  process.exit(1)
})
