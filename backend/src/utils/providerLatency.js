const latencyLog = []

const recordLatency = (provider, ms, success) => {
  latencyLog.push({ provider, ms, success, at: new Date().toISOString() })
  if (latencyLog.length > 100) latencyLog.shift()
}

const getRecentLatency = (limit = 20) => latencyLog.slice(-limit)

module.exports = { recordLatency, getRecentLatency }
