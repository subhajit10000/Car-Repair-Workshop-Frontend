# Frontend — deploy on Vercel

1. Vercel → **Add New → Project** → import this folder. Framework preset: **Vite** (build `npm run build`, output `dist`; already in `vercel.json`, which also makes client-side routes like `/community` work on refresh).
2. **Settings → Environment Variables**: `VITE_API_URL` = your deployed backend origin, e.g. `https://my-api.vercel.app` (no trailing slash, no `/api/v1`).
   Vite bakes this in at **build time** — set it first, then (re)deploy.
3. Put this frontend's URL in the backend's `CLIENT_URL` env var so CORS allows it.

Local: copy `.env.example` to `.env.local`, then `npm install && npm run dev`.
