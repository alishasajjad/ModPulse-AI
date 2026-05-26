const env = require('../config/env')

const levels = { error: 0, warn: 1, info: 2, debug: 3 }
const currentLevel = env.nodeEnv === 'production' ? levels.info : levels.debug

const format = (level, message, meta = {}) => ({
  ts: new Date().toISOString(),
  level,
  msg: message,
  ...meta,
})

const log = (level, message, meta) => {
  if (levels[level] > currentLevel) return
  const entry = format(level, message, meta)
  const line = env.nodeEnv === 'production' ? JSON.stringify(entry) : `[${entry.level}] ${entry.msg}`
  if (level === 'error') console.error(line, meta && env.nodeEnv !== 'production' ? meta : '')
  else if (level === 'warn') console.warn(line)
  else console.log(line)
}

module.exports = {
  error: (msg, meta) => log('error', msg, meta),
  warn: (msg, meta) => log('warn', msg, meta),
  info: (msg, meta) => log('info', msg, meta),
  debug: (msg, meta) => log('debug', msg, meta),
}
