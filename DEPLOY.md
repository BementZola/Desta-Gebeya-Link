# Deploying DESTA B2B MARKET

Recommended free-tier stack: **Postgres + backend on Render**, **frontend on Vercel**.

## 1. Database + Backend (Render, via `render.yaml`)

1. Push this repo to GitHub (branch `desta-b2b-market`).
2. Render Dashboard → **New → Blueprint** → connect the repo → apply.
   - Provisions `desta-postgres` (free Postgres) and `desta-backend` (Docker web service).
   - Migrations run automatically on boot (`prisma migrate deploy` in `docker/entrypoint.sh`).
3. After the backend is live, note its URL, e.g. `https://desta-backend.onrender.com`.
4. (Optional) Seed demo data once from the Render Shell: `npm run prisma:seed`.
5. Set `FRONTEND_URL` env var to your Vercel URL (for CORS).

## 2. Frontend (Vercel)

1. Vercel → **Add New → Project** → import the repo.
2. Set **Root Directory** to `apps/web` (framework auto-detected as Next.js).
3. Add env var `NEXT_PUBLIC_API_URL = https://<your-render-backend>/api`.
4. Deploy.

### CLI alternative (what Devin uses with tokens)

```bash
# Frontend
npm i -g vercel
vercel --cwd apps/web --prod --token $VERCEL_TOKEN

# Backend + DB via Render API using render.yaml (RENDER_API_KEY)
```

## Environment variables

See `.env.example`. Production requires at minimum: `DATABASE_URL`, `JWT_ACCESS_SECRET`,
`JWT_REFRESH_SECRET`, `FRONTEND_URL`, and (frontend) `NEXT_PUBLIC_API_URL`.
`RESEND_API_KEY` is optional — without it, OTP/verification emails are logged server-side.
