# Frontend (React + Vite) — Vercel ready

## Local
```
cp .env.example .env   # set VITE_API_URL
npm install
npm run dev
```

## Deploy to Vercel
1. Import this folder as a Vercel project (Framework Preset: **Vite**; build `npm run build`, output `dist`).
2. Add env var `VITE_API_URL` = your deployed backend URL, e.g. `https://your-backend.vercel.app` (no trailing slash).
3. Deploy, then set the backend's `CLIENT_URL` to this frontend's URL so CORS and cookies work.

`vercel.json` rewrites all routes to `index.html` so React Router deep links and refreshes work.
Note: `VITE_*` variables are baked in at build time — redeploy after changing them.
