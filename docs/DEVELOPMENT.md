# Development

## Prerequisites

- Node.js 18.18+ (Node 20+ recommended) and npm
- An [OpenRouter](https://openrouter.ai/) API key for AI features

## Setup

```bash
git clone https://github.com/Hemazyn/tech-interview.git
cd tech-interview
npm install
```

Create `.env.local`:

```bash
# Required for AI features
OPENROUTER_API_KEY=your_openrouter_api_key

# Optional — override the default model used by every AI route
# AI_MODEL=anthropic/claude-3.5-sonnet
```

Run the dev server:

```bash
npm run dev
```

Open http://localhost:3000

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create an optimized production build |
| `npm start` | Serve the production build |
| `npm run lint` | Lint with ESLint |
| `npm test` | Run the Jest suite once |
| `npm run test:watch` | Run tests in watch mode |
| `npm run test:coverage` | Run tests with coverage reporting |

## Testing

Jest (`next/jest`) + React Testing Library + jsdom. Tests live next to source (`*.test.js(x)`).

Coverage areas:

- `src/lib/storage.js` — sessions, bookmarks, preferences, streaks, aggregate stats
- `src/lib/resume.js` — resume persistence, normalization, AI text serialization
- `src/lib/jobMatchHistory.js` — job analysis history CRUD
- `src/lib/ai.js` — `parseJsonContent` robustness
- `src/utils/fetchQuestions.js` — API request construction
- `src/components/Form.jsx` — validation, gating, query-string routing
- `src/components/Header.jsx` — branding, nav links, mobile menu
- `src/components/Loading.jsx` — default/custom messages

> `jest.setup.js` polyfills `crypto.randomUUID`, `scrollIntoView`, and `matchMedia` for jsdom.

## CI/CD

`.github/workflows/ci.yml` runs on push/PR to `main` / `new-update`:

1. `npm ci`
2. `npm run lint`
3. `npm test -- --ci`
4. `npm run build` (uses `OPENROUTER_API_KEY` from repo secrets)

## PWA in development

The service worker registers **only in production builds** (`process.env.NODE_ENV === "production"`), so dev-mode hot reload is never fighting a stale cache. To verify PWA behavior locally:

```bash
npm run build && npm start
```

Then open http://localhost:3000, wait a moment, and check Application → Service Workers in DevTools. The install prompt appears from `beforeinstallprompt` (Chrome/Edge).
