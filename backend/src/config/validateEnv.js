const env = require('./env')

const REQUIRED_PROD = ['JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET', 'MONGODB_URI']

const validateEnv = () => {
  const warnings = []
  const errors = []

  if (env.nodeEnv === 'production') {
    for (const key of REQUIRED_PROD) {
      if (!process.env[key]) errors.push(`Missing required env: ${key}`)
    }
    if (env.jwtAccessSecret.includes('dev-')) {
      errors.push('JWT_ACCESS_SECRET must not use default dev value in production')
    }
    if (env.defaultAdminPassword === 'ModPulse2026!') {
      warnings.push('Change DEFAULT_ADMIN_PASSWORD before production deploy')
    }
  }

  if (!env.huggingfaceApiKey) {
    warnings.push('HUGGINGFACE_API_KEY not set — heuristic fallback will be used')
  }

  if (!env.redditClientId) {
    warnings.push('Reddit OAuth not configured — connect flow disabled')
  }

  warnings.forEach((w) => console.warn(`[Env] ${w}`))
  if (errors.length) {
    errors.forEach((e) => console.error(`[Env] ${e}`))
    throw new Error(`Environment validation failed: ${errors.join('; ')}`)
  }
}

module.exports = { validateEnv }
