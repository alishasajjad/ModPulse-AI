# ModPulse AI — Reddit Devvit App

Official [Reddit Devvit](https://developers.reddit.com/) integration for ModPulse AI. Installs into subreddits via the Reddit Developer Platform and forwards live Reddit events to the ModPulse Node.js backend.

## Architecture

```
Reddit (comments, posts, reports, mod actions)
        ↓ Devvit triggers
devvit/src/server (Express, bundled to CJS)
        ↓ HTTPS + X-ModPulse-Devvit-Key
backend /api/devvit/*  →  AI Moderation, Threats, Copilot, Analytics, OS features
        ↓ Socket.io
frontend dashboard (live alerts)
```

## Setup

### 1. Backend

```bash
cd backend
# Add to .env:
# DEVVIT_API_KEY=your-shared-secret
# DEVVIT_ALLOW_OPEN_IN_DEV=true
# DEVVIT_ALLOW_MOCK=true
npm start
```

### 2. Devvit app

```bash
cd devvit
cp .env.example .env
npm install
npm run build
```

Set `MODPULSE_API_URL` to your public backend URL (use ngrok for local playtest). Add that host to `permissions.http.domains` in `devvit.json`.

### 3. Reddit CLI

Install the [Devvit CLI](https://developers.reddit.com/docs/quickstart), then:

```bash
cd devvit
devvit login
devvit playtest
```

Use `DEVVIT_SUBREDDIT` or `dev.subreddit` in `devvit.json` for your test community.

### 4. Production upload

```bash
npm run build
devvit upload
devvit publish
```

Add a 1024×1024 PNG at `assets/icon.png` and `marketingAssets.icon` in `devvit.json` before store submission.

## Mock events (no Reddit credentials)

```bash
curl -X POST http://localhost:5000/api/devvit/mock/simulate \
  -H "Content-Type: application/json" \
  -H "X-ModPulse-Devvit-Key: YOUR_KEY" \
  -d "{\"subreddit\":\"r/gaming\",\"count\":8}"
```

Watch the ModPulse dashboard Alerts and Threat Detection pages for live Socket.io updates.

## API reference

| Endpoint | Description |
|----------|-------------|
| `POST /api/devvit/install` | Register subreddit |
| `POST /api/devvit/events` | Ingest Reddit event (async queue) |
| `POST /api/devvit/events/sync` | Process event immediately |
| `POST /api/devvit/actions/sync` | Sync moderator action |
| `GET /api/devvit/status` | Integration health + queue stats |
| `POST /api/devvit/mock/simulate` | Dev/test mock Reddit stream |

Auth: header `X-ModPulse-Devvit-Key` or HMAC `X-ModPulse-Signature`.
