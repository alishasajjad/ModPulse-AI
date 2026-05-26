const mongoose = require('mongoose')
const env = require('./env')

const MAX_RETRIES = 5
const RETRY_DELAY_MS = 3000

let isShuttingDown = false

const connectDatabase = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection
  }

  mongoose.set('strictQuery', true)

  let lastError
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      await mongoose.connect(env.mongodbUri, {
        serverSelectionTimeoutMS: 10000,
        socketTimeoutMS: 30000,
        maxPoolSize: 50,
        minPoolSize: 5,
        maxIdleTimeMS: 30000,
        retryWrites: true,
        w: 'majority',
        compressors: ['zlib'],
      })

      console.log(`MongoDB connected: ${mongoose.connection.name}`)

      mongoose.connection.on('disconnected', () => {
        if (!isShuttingDown) {
          console.warn('[MongoDB] Disconnected — attempting reconnect on next operation')
        }
      })

      mongoose.connection.on('error', (err) => {
        console.error('[MongoDB] Connection error:', err.message)
      })

      mongoose.connection.on('reconnected', () => {
        console.log('[MongoDB] Reconnected')
      })

      return mongoose.connection
    } catch (err) {
      lastError = err
      console.error(`[MongoDB] Connect attempt ${attempt}/${MAX_RETRIES} failed:`, err.message)
      if (attempt < MAX_RETRIES) {
        await new Promise((r) => setTimeout(r, RETRY_DELAY_MS * attempt))
      }
    }
  }

  throw lastError
}

const disconnectDatabase = async () => {
  isShuttingDown = true
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close()
    console.log('[MongoDB] Connection closed')
  }
}

module.exports = { connectDatabase, disconnectDatabase }
