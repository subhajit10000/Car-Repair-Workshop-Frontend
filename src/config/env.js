// Single source of truth for the backend origin.
// Set VITE_API_URL in Vercel (Project Settings -> Environment Variables) to
// your deployed backend, e.g. https://your-api.onrender.com  (no trailing slash).
// When it is not set the app falls back to the local dev backend, so
// `npm run dev` behaves exactly as before.
export const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/+$/, "");
