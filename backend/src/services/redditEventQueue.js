const crypto = require('crypto')
const logger = require('../utils/devvitLogger')

const MAX_RETRIES = 3
const MAX_CONCURRENT = 4

let processor = null
let running = false
const queue = []
const inFlight = new Set()

const hashPayload = (payload) =>
  crypto.createHash('sha256').update(JSON.stringify(payload)).digest('hex').slice(0, 24)

const enqueueRedditEvent = (job) => {
  queue.push({ ...job, enqueuedAt: Date.now(), attempts: 0 })
  if (!running) processQueue()
}

const processQueue = async () => {
  if (!processor) return
  running = true

  while (queue.length > 0 && inFlight.size < MAX_CONCURRENT) {
    const job = queue.shift()
    const key = job.eventId
    if (inFlight.has(key)) continue
    inFlight.add(key)

    processor(job)
      .catch((err) => {
        job.attempts += 1
        logger.error('Queue job failed', { eventId: job.eventId, error: err.message })
        if (job.attempts < MAX_RETRIES) {
          queue.push(job)
        }
      })
      .finally(() => {
        inFlight.delete(key)
      })
  }

  if (queue.length > 0) {
    setTimeout(processQueue, 250)
  } else {
    running = false
  }
}

const startRedditEventQueue = (processFn) => {
  processor = processFn
  logger.info('Reddit event queue started')
}

const getQueueStats = () => ({
  pending: queue.length,
  inFlight: inFlight.size,
})

module.exports = {
  enqueueRedditEvent,
  startRedditEventQueue,
  getQueueStats,
  hashPayload,
}
