# Mahajan Hospital — Serverless Chatbot API (Vercel Functions)

Lightweight, deterministic, English-only administrative FAQ API for the Mahajan Multispecialist Hospital static frontend.

## Structure
- `api/chat.js`: `POST /api/chat` serverless endpoint (intent matching, input validation, strict CORS, per-IP rate limiting)
- `api/health.js`: `GET /api/health` verification endpoint
- `data/knowledge-base.json`: Verified hospital administrative FAQ rules and safe fallback actions
- `lib/matcher.js`: Deterministic normalized keyword & phrase scoring engine
- `lib/security.js`: Origin allowlist validation, input bounds, and MVP in-memory rate limiter
- `dev-server.js`: Local HTTP runner invoking the exact Vercel handler exports on port `3001`

## Environment Variables (Vercel Project Settings)
- `ALLOWED_ORIGINS`: Comma-separated allowed frontend origins, e.g. `https://shak117.github.io,https://mahajanhospital.in,https://www.mahajanhospital.in`
- `RATE_LIMIT_WINDOW_MS`: Optional window size in ms (default: `60000`)
- `RATE_LIMIT_MAX_REQUESTS`: Optional max requests per IP per window (default: `25`)
- `MAX_MESSAGE_LENGTH`: Optional max character length per query (default: `500`)

## Vercel Deployment (Isolated from GitHub Pages)
1. Import this repository into a dedicated Vercel project (or push `chatbot-api/` to its own repo).
2. Set **Root Directory** to `chatbot-api` and Framework Preset to **Other**.
3. Configure `ALLOWED_ORIGINS` with your live GitHub Pages / custom domain URL (no trailing slash).
4. Deploy and copy the resulting Vercel URL (e.g. `https://<project>.vercel.app`).
5. Set `VITE_CHAT_API_URL=https://<project>.vercel.app` when building the GitHub Pages frontend (`npm run build --prefix frontend`).

> Note: Keep GitHub Pages configured to build **only** `frontend/` (`npm run build` in `frontend`, publishing `frontend/dist`). Backend folders (`chatbot-api/`, `backend/`) remain excluded from GitHub Pages static assets.
