# 🚀 Deploying Prepio from GitHub (without Vercel)

Prepio is a **Next.js App Router application with API routes** (`/api/*`) that proxy to
OpenRouter, plus a service worker for offline PWA support. That means it needs a host that can
run a **Node server** (API routes) — it is **not a static site**, so plain GitHub Pages cannot
serve it as-is.

> TL;DR: the easiest non-Vercel path is **Render** (or Railway / Fly.io). GitHub Pages only
> works if you accept losing the AI features.

## What the app needs from a host

| Requirement | Why |
| --- | --- |
| Node.js runtime (server) | `src/app/api/*` routes run server-side |
| Environment variable `OPENROUTER_API_KEY` | All AI calls go through OpenRouter |
| Optional: `AI_MODEL` | Override the default model (`openai/gpt-4o-mini`) |
| Static file serving for `/public` | PWA manifest, service worker, icons |

---

## Option 1 — Render (recommended, closest to "set and forget")

Render runs the full Next.js server and deploys automatically from a GitHub repo.

1. **Prepare the repo** (one-time):
   - Next.js already builds a standalone server; enable it by adding `output: "standalone"` to `next.config.mjs`:
     ```js
     const nextConfig = { output: "standalone", eslint: { ignoreDuringBuilds: true } }
     ```
   - Commit and push. Render's build command runs `npm install && npm run build` and starts `npm start`.
2. **Create the service**:
   - [render.com](https://render.com) → **New → Web Service** → connect your GitHub repo.
   - Runtime: **Node** · Build command: `npm install && npm run build` · Start command: `npm start`.
   - Add environment variables:
     - `OPENROUTER_API_KEY=sk-or-...`
     - `AI_MODEL=openai/gpt-4o-mini` (optional)
   - Choose a free or paid instance and deploy. Render redeploys on every push to the branch.
3. **PWA note**: the service worker registers only in production builds, so it works as-is on Render.

## Option 2 — Railway

Railway builds the repo with Nixpacks (auto-detects Next.js) or a Dockerfile.

- Connect the GitHub repo → **New Project → Deploy from GitHub**.
- Set `OPENROUTER_API_KEY` in the service's **Variables** tab.
- If auto-detection struggles, add a `Dockerfile`:
  ```dockerfile
  FROM node:20-alpine AS base
  WORKDIR /app
  COPY package*.json ./
  RUN npm ci
  COPY . .
  ENV NODE_ENV=production
  RUN npm run build
  CMD ["npm", "start"]
  ```

## Option 3 — GitHub Pages (static only, AI features disabled)

GitHub Pages cannot run `next start` or API routes. The only way to use it is a **static export**:

- Set `output: "export"` in `next.config.mjs`, run `npm run build`, and deploy the generated `out/`
  folder via the **Actions** workflow (e.g. `actions/deploy-pages@v4`).
- ⚠️ Consequences: every `/api/*` call (questions, job match, resume parsing, interview,
  practice plan, daily briefing) stops working, and the service worker/manifest still load but
  offline analysis is impossible. Only worth it for a static demo of the UI.

## Option 4 — Cloudflare Pages (experimental)

Cloudflare Pages supports Next.js through `@cloudflare/next-on-pages`. API routes must run on
the **Edge runtime** (`export const runtime = "edge"` on each route) — `pdfjs-dist`, `mammoth`,
`jspdf`, and `docx` are used only client-side, so the server routes are plain `fetch` calls and
can run on the edge. Note: Next.js 15 + App Router support here is still maturing; expect to
debug build issues.

---

## Environment variables checklist

| Variable | Required | Purpose |
| --- | --- | --- |
| `OPENROUTER_API_KEY` | ✅ | Authentication for every AI call |
| `AI_MODEL` | ❌ | Default `openai/gpt-4o-mini` |

Never commit the key. Add it in the host's dashboard (Render: *Environment*, Railway: *Variables*).

## CI/CD that already exists

The repo ships a GitHub Actions workflow (`.github/workflows/ci.yml`) that runs **lint + tests**
on every push/PR. That stays unchanged regardless of the host; the host only takes over the
*build + deploy* step.
