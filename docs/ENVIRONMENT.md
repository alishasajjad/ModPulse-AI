# Environment variables

Complete reference for backend and frontend configuration. The API listens on **port 5000** by default.

---

## Backend (`backend/.env`)

Copy from `backend/.env.example`:

```bash
cp backend/.env.example backend/.env
```

### Server

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `PORT` | No | `5000` | HTTP API port |
| `NODE_ENV` | Prod | `development` | `development` \| `production` |
| `API_PUBLIC_URL` | Prod | — | Public API URL (OAuth links) |
| `MODPULSE_PUBLIC_URL` | Prod | — | Public frontend URL |

### Database

| Variable | Required | Description |
|----------|----------|-------------|
| `MONGODB_URI` | **Yes** | MongoDB connection string |

**Local example:**

```env
MONGODB_URI=mongodb://127.0.0.1:27017/modpulse_ai
```

**MongoDB Atlas example:**

```env
MONGODB_URI=mongodb+srv://USER:PASSWORD@cluster.mongodb.net/modpulse_ai?retryWrites=true&w=majority
```

Atlas checklist:

1. Create database user with read/write on `modpulse_ai`  
2. Network Access → allow your IP (or `0.0.0.0/0` for dev only)  
3. Copy connection string from **Connect → Drivers**

### CORS

| Variable | Required | Description |
|----------|----------|-------------|
| `CORS_ORIGIN` | **Yes** | Allowed frontend origin(s), comma-separated |

```env
CORS_ORIGIN=http://localhost:5173
```

Production:

```env
CORS_ORIGIN=https://app.yourdomain.com
```

### Authentication

| Variable | Required | Description |
|----------|----------|-------------|
| `JWT_ACCESS_SECRET` | **Yes** | Access token signing secret (32+ random bytes) |
| `JWT_REFRESH_SECRET` | **Yes** | Refresh token signing secret |
| `JWT_ACCESS_EXPIRES` | No | e.g. `15m` |
| `JWT_REFRESH_EXPIRES` | No | e.g. `7d` |
| `AUTH_DISABLED` | No | `true` skips auth — **dev only** |
| `DEFAULT_ADMIN_EMAIL` | No | Bootstrap admin email |
| `DEFAULT_ADMIN_PASSWORD` | No | Bootstrap admin password |
| `RBAC_RELAXED` | No | `true` relaxes route RBAC in development |

### AI — Hugging Face (no Perspective API)

| Variable | Required | Description |
|----------|----------|-------------|
| `HUGGINGFACE_API_KEY` | No | Hugging Face Inference API token |
| `HUGGINGFACE_MODEL` | No | Default: `unitary/toxic-bert` |

```env
HUGGINGFACE_API_KEY=hf_your_token_here
HUGGINGFACE_MODEL=unitary/toxic-bert
```

Without a key, the platform uses **heuristic moderation** automatically.

### Reddit OAuth

| Variable | Required | Description |
|----------|----------|-------------|
| `REDDIT_CLIENT_ID` | No | Reddit app client ID |
| `REDDIT_CLIENT_SECRET` | No | Reddit app secret |
| `REDDIT_REDIRECT_URI` | No | OAuth callback URL |
| `REDDIT_USER_AGENT` | No | User agent string for API |

```env
REDDIT_CLIENT_ID=your_client_id
REDDIT_CLIENT_SECRET=your_client_secret
REDDIT_REDIRECT_URI=http://localhost:5000/api/auth/reddit/callback
REDDIT_USER_AGENT=ModPulseAI/2.0 by u/your_reddit_username
```

Create app: [reddit.com/prefs/apps](https://www.reddit.com/prefs/apps) → **web app**.

### Devvit

| Variable | Required | Description |
|----------|----------|-------------|
| `DEVVIT_API_KEY` | No | Devvit API key |
| `DEVVIT_WEBHOOK_SECRET` | No | Webhook HMAC secret (production) |
| `DEVVIT_ALLOW_OPEN_IN_DEV` | No | `true` — relaxed dev webhook auth |
| `DEVVIT_ALLOW_MOCK` | No | `true` — accept mock payloads locally |

### Demo & seeding

| Variable | Required | Description |
|----------|----------|-------------|
| `DEMO_MODE` | No | `true` enables `/api/demo` routes |
| `SEED_ON_STARTUP` | No | `true` runs seed orchestrator on boot |

```env
DEMO_MODE=true
SEED_ON_STARTUP=true
```

### Rate limiting

| Variable | Default | Description |
|----------|---------|-------------|
| `RATE_LIMIT_WINDOW_MS` | `60000` | Window size |
| `RATE_LIMIT_MAX` | `120` | Max requests per window per IP |

### Optional Redis

| Variable | Description |
|----------|-------------|
| `REDIS_URL` | Redis connection URL (Docker Compose sets `redis://redis:6379`) |

---

## Frontend (`frontend/.env`)

```env
VITE_API_URL=http://localhost:5000
```

| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | Backend base URL including scheme and port **5000** |

Socket.io client derives URL from `VITE_API_URL` with path `/socket.io`.

---

## Production checklist

- [ ] Strong unique `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`  
- [ ] `NODE_ENV=production`  
- [ ] `AUTH_DISABLED=false`  
- [ ] `DEMO_MODE=false` on production SaaS (enable only on demo instances)  
- [ ] `RBAC_RELAXED=false`  
- [ ] `CORS_ORIGIN` set to exact frontend origin(s)  
- [ ] MongoDB Atlas user with least privilege  
- [ ] HTTPS for frontend and API  
- [ ] `HUGGINGFACE_API_KEY` set if live AI scoring required  
- [ ] Reddit OAuth redirect URI matches production API URL  

---

## Example minimal production `.env` (backend)

```env
PORT=5000
NODE_ENV=production
MONGODB_URI=mongodb+srv://...
CORS_ORIGIN=https://modpulse.example.com
JWT_ACCESS_SECRET=<generated>
JWT_REFRESH_SECRET=<generated>
API_PUBLIC_URL=https://api.modpulse.example.com
MODPULSE_PUBLIC_URL=https://modpulse.example.com
HUGGINGFACE_API_KEY=hf_...
HUGGINGFACE_MODEL=unitary/toxic-bert
DEMO_MODE=false
AUTH_DISABLED=false
SEED_ON_STARTUP=false
```
