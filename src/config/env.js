// Single source of truth for the backend origin.
// Set VITE_API_URL in Vercel (Project Settings -> Environment Variables) to
// your deployed backend, e.g. https://your-api.onrender.com  (no trailing slash).
// When it is not set the app falls back to the local dev backend, so
// `npm run dev` behaves exactly as before.
export const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/+$/, "");

if (import.meta.env.PROD && !import.meta.env.VITE_API_URL) {
  // On Vercel this means the env var wasn't set *before the build ran* — Vite
  // bakes VITE_* values in at build time, so set it, then redeploy.
  console.error("VITE_API_URL is not set: the app will try to call http://localhost:5000, which cannot work in production.");
}
