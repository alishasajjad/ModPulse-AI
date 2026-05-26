# ModPulse AI — Backend API

Node.js / Express 5 API for the ModPulse AI moderation operating system.

**Default port:** `5000`  
**Stack:** Express, Mongoose, Socket.io, Hugging Face Toxic-BERT + heuristics

> No Google Perspective API. See [docs/AI_WORKFLOWS.md](../docs/AI_WORKFLOWS.md).

Full documentation: [../README.md](../README.md) · [docs/](../docs/)

---

## Modules

| Module | Base path |
|--------|-----------|
| AI Moderation | `/api/moderation` |
| Community Intelligence | `/api/community` |
| Threat Detection | `/api/threats` |
| Moderator Copilot | `/api/copilot` |
| Analytics | `/api/analytics` |
| **ModPulse OS** | `/api/os` |
| Auth & Reddit OAuth | `/api/auth`, `/api/reddit` |
| Demo (optional) | `/api/demo` |
| Devvit webhooks | `/api/devvit` |

### ModPulse OS (`/api/os`)

| Feature | Endpoints |
|---------|-----------|
| Raid simulator | `POST /api/os/raid/start`, `/stop`, `/reset` |
| Reddit sandbox | `POST /api/os/sandbox/*` |
| Copilot NL chat | `POST /api/os/copilot/chat` |
| Appeals | `GET|POST /api/os/appeals` |
| Lockdown | `POST /api/os/lockdown/activate`, `/clear` |
| Reputation | `GET /api/os/reputation/*` |
| Timeline replay | `GET /api/os/timeline/:id` |
| Accuracy metrics | `GET /api/os/accuracy` |

---

## Quick start

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

Verify: `GET http://localhost:5000/health`

---

## Environment

Minimum `.env`:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/modpulse_ai
CORS_ORIGIN=http://localhost:5173
JWT_ACCESS_SECRET=<random>
JWT_REFRESH_SECRET=<random>
```

Optional: `HUGGINGFACE_API_KEY`, `DEMO_MODE=true`, `SEED_ON_STARTUP=true`

Full list: [docs/ENVIRONMENT.md](../docs/ENVIRONMENT.md)

---

## AI providers

1. **Hugging Face** — `unitary/toxic-bert` (when `HUGGINGFACE_API_KEY` is set)  
2. **Heuristic fallback** — always available offline  

Files: `src/services/providers/huggingfaceProvider.js`, `heuristicProvider.js`

---

## Socket.io

Path: `/socket.io` on port **5000**

Events: `threat:alert`, `raid:*`, `copilot:*`, `analytics:live-metrics`, `lockdown:updated`, `appeal:*`, `sandbox:*`

Catalog: [docs/SOCKET.md](../docs/SOCKET.md)

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Nodemon development server |
| `npm start` | Production start |
| `npm test` | Jest + Supertest |
| `npm run reddit:mock` | Inject mock Reddit events |

---

## Project structure

```
backend/src/
├── config/       # env, database, socket
├── controllers/
├── middleware/   # auth, RBAC, security
├── models/       # Mongoose schemas
├── routes/       # incl. osRoutes.js
├── services/     # business logic + providers
└── utils/
```

---

## API examples

```bash
# Health
curl http://localhost:5000/health

# Analyze (requires auth unless AUTH_DISABLED)
curl -X POST http://localhost:5000/api/moderation/analyze \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"commentText":"Sample comment"}'

# Raid simulation
curl -X POST http://localhost:5000/api/os/raid/start \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"subreddit":"r/gaming"}'
```

Full reference: [docs/API.md](../docs/API.md)

---

## License

MIT — see repository [LICENSE](../LICENSE)
