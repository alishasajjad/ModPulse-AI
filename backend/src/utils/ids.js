const crypto = require('crypto')

const newId = (prefix = 'id') => `${prefix}-${crypto.randomUUID()}`

module.exports = { newId }
