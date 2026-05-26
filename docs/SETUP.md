# Local setup

Complete guide to run ModPulse AI on your machine for development, FYP demos, or portfolio review.

---

## Requirements

| Requirement | Version |
|-------------|---------|
| Node.js | 20+ |
| npm | 10+ |
| MongoDB | 6+ local **or** MongoDB Atlas |
| Git | Any recent |

Optional:

- Hugging Face API key (live Toxic-BERT; heuristics work without it)
- Reddit OAuth app (subreddit connection only)
- Docker Desktop (containerized stack)

---

## 1. Clone the repository

```bash
git clone https://github.com/your-username/ModPulse_AI.git
cd ModPulse_AI
```

---

## 2. Install dependencies

```bash
cd backend
npm install

cd ../frontend
npm install
```

---

## 3. Configure backend environment

```bash
cd ../backend
cp .env.example .env
```

**Minimum required variables:**

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/modpulse_ai
CORS_ORIGIN=http://localhost:5173
JWT_ACCESS_SECRET=your-long-random-access-secret
JWT_REFRESH_SECRET=your-long-random-refresh-secret
DEFAULT_ADMIN_EMAIL=admin@modpulse.ai
DEFAULT_ADMIN_PASSWORD=ModPulse2026!
```

For **MongoDB Atlas**, replace `MONGODB_URI` with your Atlas connection string.

Full reference: [ENVIRONMENT.md](ENVIRONMENT.md)

---

## 4. Configure frontend environment

```bash
cd ../frontend
cp .env.example .env
```

```env
VITE_API_URL=http://localhost:5000
```

Socket.io uses the same host as `VITE_API_URL` (path `/socket.io`).

---

## 5. Start MongoDB (if local)

**Windows (service)** or:

```bash
mongod --dbpath ./data/db
```

**Docker only Mongo:**

```bash
docker run -d -p 27017:27017 --name modpulse-mongo mongo:7
```

---

## 6. Start the API

```bash
cd backend
npm run dev
```

Expected:

- Console: `MongoDB connected`
- `GET http://localhost:5000/health` → `{ "success": true, ... }`

Default admin is bootstrapped on first run when no users exist.

---

## 7. Start the frontend

```bash
cd frontend
npm run dev
```

Open **http://localhost:5173**

| Route | Description |
|-------|-------------|
| `/` | Marketing landing |
| `/login` | Sign in |
| `/dashboard` | Command center (protected) |
| `/threat-detection` | Threat + raid simulator |
| `/reddit-sandbox` | Fake Reddit environment |
| `/copilot` | Moderator copilot + chat |

---

## 8. Sign in

| Field | Default |
|-------|---------|
| Email | `admin@modpulse.ai` |
| Password | `ModPulse2026!` |

(Override via `DEFAULT_ADMIN_EMAIL` / `DEFAULT_ADMIN_PASSWORD` in `backend/.env`.)

---

## Development tips

### Seed sample data on startup

```env
SEED_ON_STARTUP=true
```

### Portfolio demo mode

```env
DEMO_MODE=true
SEED_ON_STARTUP=true
```

After login:

```bash
curl -X POST http://localhost:5000/api/demo/seed \
  -H "Authorization: Bearer <access_token>"
```

### Auth bypass (local debugging only)

```env
AUTH_DISABLED=true
```

Never use in production.

### Relaxed RBAC (local)

```env
RBAC_RELAXED=true
```

### Mock Reddit events (CLI)

```bash
cd backend
npm run reddit:mock
```

### AI without Hugging Face

Leave `HUGGINGFACE_API_KEY` empty — heuristic provider scores content locally.

---

## Docker setup

From repository root:

```bash
docker compose up --build
```

| Service | Port |
|---------|------|
| Frontend (nginx) | 5173 |
| Backend API | 5000 |
| MongoDB | 27017 |
| Redis | 6379 |

Set secrets via environment or `.env` file referenced by Compose.

Production:

```bash
docker compose -f docker-compose.prod.yml up --build -d
```

---

## Verify installation

- [ ] `GET /health` returns 200  
- [ ] Login succeeds at `/login`  
- [ ] Dashboard loads at `/dashboard`  
- [ ] Socket status shows connected (not permanent offline banner)  
- [ ] **Start Raid Simulation** on Threat Detection works  
- [ ] Sandbox comment analysis returns AI result  
- [ ] Theme toggle persists after page reload  

---

## Next steps

- [API reference](API.md)  
- [Socket.io events](SOCKET.md)  
- [AI workflows](AI_WORKFLOWS.md)  
- [Deployment](DEPLOYMENT.md)
