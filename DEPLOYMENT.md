# ModPulse AI — Production Deployment

## Stack

| Layer | Target |
|-------|--------|
| Frontend | Vercel (static) or Docker + nginx |
| Backend | Render, Railway, or Docker |
| Database | MongoDB Atlas |
| Cache (optional) | Redis / Upstash |

## Quick start (Docker)

```bash
cp backend/.env.example backend/.env
# Edit secrets, then:
docker compose up --build
```

- Frontend: http://localhost:5173  
- API: http://localhost:5000  
- Health: http://localhost:5000/health  

## Vercel (frontend)

1. Set root to `frontend`
2. Build: `npm run build`
3. Output: `dist`
4. Environment: `VITE_API_URL=https://your-api.onrender.com`

## Render / Railway (backend)

1. Root: `backend`
2. Start: `node src/server.js`
3. Set all variables from `backend/.env.example`
4. Use MongoDB Atlas connection string with `/modpulse_ai`

## Reddit OAuth

1. Create app at https://www.reddit.com/prefs/apps (web app)
2. Redirect URI must match `REDDIT_REDIRECT_URI` exactly
3. Users connect via **Settings → Connect Reddit**

## Default admin

On first boot with empty users collection, a super admin is created:

- Email: `DEFAULT_ADMIN_EMAIL` (default `admin@modpulse.ai`)
- Password: `DEFAULT_ADMIN_PASSWORD` — **change immediately in production**

## Security checklist

- [ ] Strong `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET`
- [ ] `AUTH_DISABLED=false`
- [ ] `NODE_ENV=production`
- [ ] HTTPS on API and frontend
- [ ] Restrict `CORS_ORIGIN` to your domain
- [ ] Rotate default admin password
