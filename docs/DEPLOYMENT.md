# Deployment guide

Deploy ModPulse AI for production SaaS or portfolio demo instances.

**API port:** `5000` (configure via `PORT`)  
**Frontend:** static build (`frontend/dist`) or Docker nginx on port `5173`/`80`

---

## Architecture summary

| Component | Recommended platform |
|-----------|---------------------|
| Frontend SPA | Vercel, Netlify, Cloudflare Pages, Nginx |
| API + Socket.io | Railway, Render, Fly.io, VPS, Docker |
| Database | MongoDB Atlas |
| Cache (optional) | Redis Cloud |

Socket.io must run on the **same origin** as the REST API (or configure reverse proxy for WebSocket upgrade).

---

## Frontend deployment

### Build

```bash
cd frontend
npm install
npm run build
```

Output: `frontend/dist/`

### Environment (build time)

| Variable | Example |
|----------|---------|
| `VITE_API_URL` | `https://api.yourdomain.com` |

### Vercel

1. Import repository; set root directory to `frontend`.  
2. Build command: `npm run build`  
3. Output directory: `dist`  
4. Add environment variable `VITE_API_URL`.  
5. Configure SPA rewrites (see `vercel.json` if present).

### Static + Nginx

Use `deploy/nginx.prod.conf` or Docker frontend image. Ensure all routes fallback to `index.html` for React Router.

---

## Backend deployment

### Start command

```bash
cd backend
npm install --production
npm start
```

Development: `npm run dev` (nodemon).

### Required environment

See [ENVIRONMENT.md](ENVIRONMENT.md). Production minimum:

```env
PORT=5000
NODE_ENV=production
MONGODB_URI=mongodb+srv://...
CORS_ORIGIN=https://app.yourdomain.com
JWT_ACCESS_SECRET=<strong-secret>
JWT_REFRESH_SECRET=<strong-secret>
API_PUBLIC_URL=https://api.yourdomain.com
MODPULSE_PUBLIC_URL=https://app.yourdomain.com
AUTH_DISABLED=false
DEMO_MODE=false
SEED_ON_STARTUP=false
```

### Railway / Render

1. Set root to `backend`.  
2. Start: `npm start`.  
3. Health check path: `/health`.  
4. Expose port **5000**.  
5. Enable WebSocket support on the platform.  

Use `railway.json` or `render.yaml` in the repository if provided.

### Reverse proxy (Nginx) example

Proxy both HTTP and WebSocket to port 5000:

```nginx
location / {
    proxy_pass http://127.0.0.1:5000;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_set_header Host $host;
}
```

---

## MongoDB Atlas

1. Create cluster (M10+ for production workloads).  
2. Database user with read/write on `modpulse_ai`.  
3. Network access: restrict to API server IPs.  
4. Set `MONGODB_URI` on the API service.  
5. Verify indexes after deploy (see [DATABASE.md](DATABASE.md)).

---

## Redis (optional)

Docker Compose includes Redis. For cloud:

```env
REDIS_URL=redis://default:password@host:6379
```

Used when caching features are enabled.

---

## Docker deployment

### Development stack

```bash
docker compose up --build
```

| Service | Port |
|---------|------|
| frontend | 5173 |
| backend | 5000 |
| mongo | 27017 |
| redis | 6379 |

Pass secrets via shell env or `.env` file.

### Production stack

```bash
docker compose -f docker-compose.prod.yml up --build -d
```

Uses multi-stage builds and production Nginx config. PM2 alternative: `ecosystem.config.js` for bare-metal Node processes.

---

## CI/CD

`.github/workflows/ci.yml` (when configured):

- Backend: `npm test` (Jest + Supertest)
- Frontend: `npm run build` + `npm test` (Vitest)

Extend with deploy jobs using repository secrets for hosting platforms.

---

## Portfolio demo instance

For FYP / recruiter demos (isolated from production):

```env
DEMO_MODE=true
SEED_ON_STARTUP=true
RBAC_RELAXED=false
```

After deploy, seed data:

```bash
curl -X POST https://api.example.com/api/demo/seed \
  -H "Authorization: Bearer <admin_access_token>"
```

Optional live traffic:

```bash
curl -X POST https://api.example.com/api/demo/traffic/start \
  -H "Authorization: Bearer <admin_token>"
```

Demo checklist:

- [ ] Raid simulator works (`/threat-detection`)  
- [ ] Sandbox analyzes comments (`/reddit-sandbox`)  
- [ ] Copilot chat responds (`/copilot`)  
- [ ] Theme toggle persists  
- [ ] Socket shows online  

---

## Production security checklist

- [ ] `AUTH_DISABLED=false`  
- [ ] `DEMO_MODE=false` (unless dedicated demo URL)  
- [ ] Strong JWT secrets (32+ bytes, unique per environment)  
- [ ] HTTPS everywhere  
- [ ] CORS restricted to frontend origin  
- [ ] Rate limits enabled  
- [ ] Atlas IP allowlist configured  
- [ ] Secrets not committed to git  
- [ ] `DEVVIT_ALLOW_MOCK=false` in production  

---

## Post-deploy verification

```bash
curl https://api.yourdomain.com/health
```

| Check | Expected |
|-------|----------|
| Login | Works with production admin |
| Dashboard | Loads metrics |
| WebSocket | No permanent offline banner |
| Analyze | Returns scores (HF or heuristic) |
| Raid start | `POST /api/os/raid/start` succeeds |
| Lockdown | `POST /api/os/lockdown/activate` persists state |

---

## Troubleshooting deployment

| Issue | Fix |
|-------|-----|
| CORS errors | Match `CORS_ORIGIN` to exact frontend URL (scheme + host) |
| Socket fails behind proxy | Enable WebSocket upgrade headers |
| 502 on API | Check `PORT=5000`, health check path |
| Mongo timeout | Atlas IP allowlist + correct URI |
| AI always heuristic | Set `HUGGINGFACE_API_KEY`; check outbound HTTPS |

---

## Related docs

- [Environment variables](ENVIRONMENT.md)  
- [Local setup](SETUP.md)  
- [Architecture](ARCHITECTURE.md)
