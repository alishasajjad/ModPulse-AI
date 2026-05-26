require('dotenv').config()

const DEFAULT_ATLAS = 'mongodb://127.0.0.1:27017/modpulse_ai'

const buildMongoUri = () => {
  const raw = process.env.MONGODB_URI || DEFAULT_ATLAS
  if (raw.includes('/modpulse_ai')) return raw
  if (raw.includes('?')) return raw.replace('?', '/modpulse_ai?')
  return `${raw.replace(/\/$/, '')}/modpulse_ai`
}

const env = {
  port: parseInt(process.env.PORT, 10) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongodbUri: buildMongoUri(),
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  huggingfaceApiKey: process.env.HUGGINGFACE_API_KEY || '',
  huggingfaceModel: process.env.HUGGINGFACE_MODEL || 'unitary/toxic-bert',
  seedOnStartup: process.env.SEED_ON_STARTUP !== 'false',
  devvitApiKey: process.env.DEVVIT_API_KEY || '',
  devvitWebhookSecret: process.env.DEVVIT_WEBHOOK_SECRET || '',
  devvitAllowOpenInDev: process.env.DEVVIT_ALLOW_OPEN_IN_DEV !== 'false',
  devvitAllowMock: process.env.DEVVIT_ALLOW_MOCK !== 'false',
  modpulsePublicUrl: process.env.MODPULSE_PUBLIC_URL || 'http://localhost:5173',
  apiPublicUrl: process.env.API_PUBLIC_URL || 'http://localhost:5000',
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET || 'dev-access-secret-change-in-production',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret-change-in-production',
  jwtAccessExpires: process.env.JWT_ACCESS_EXPIRES || '15m',
  jwtRefreshExpires: process.env.JWT_REFRESH_EXPIRES || '7d',
  authDisabled: process.env.AUTH_DISABLED === 'true',
  bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS, 10) || 12,
  redditClientId: process.env.REDDIT_CLIENT_ID || '',
  redditClientSecret: process.env.REDDIT_CLIENT_SECRET || '',
  redditRedirectUri:
    process.env.REDDIT_REDIRECT_URI || 'http://localhost:5000/api/auth/reddit/callback',
  redditUserAgent: process.env.REDDIT_USER_AGENT || 'ModPulseAI/1.0 (SaaS moderation platform)',
  defaultAdminEmail: process.env.DEFAULT_ADMIN_EMAIL || 'admin@modpulse.ai',
  defaultAdminPassword: process.env.DEFAULT_ADMIN_PASSWORD || 'ModPulse2026!',
  redisUrl: process.env.REDIS_URL || '',
  rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 60_000,
  rateLimitMax: parseInt(process.env.RATE_LIMIT_MAX, 10) || 120,
  demoMode: process.env.DEMO_MODE === 'true',
  /** When true, route-level authorize() is skipped (local dev / demo). Set RBAC_RELAXED=false to enforce roles in dev. */
  devRelaxedRbac:
    process.env.RBAC_RELAXED !== 'false' &&
    (process.env.NODE_ENV !== 'production' || process.env.DEMO_MODE === 'true'),
}

module.exports = env
