# PWA

Prepio is a fully installable, offline-capable Progressive Web App.

## Installability

- **`public/manifest.json`** — name/short-name `Prepio`, theme color `#14b8a6`, background `#0a0f1e`, `display: standalone`, icons (192/512 + maskable) in `public/icons/`, and **shortcuts** to `/match` and `/profile`.
- **`src/components/PWAInstaller.jsx`** — registers the service worker (production only) and listens for `beforeinstallprompt`; renders a floating **Install Prepio** card that calls `prompt()`. Hides after install or dismissal.
- **`src/app/layout.js`** — links the manifest and apple-touch icon; `viewport.themeColor` keeps the status bar themed.

## Service worker (`public/sw.js`)

Strategy (cache version `prepio-v1`):

| Request type | Strategy |
| --- | --- |
| Page navigations | **Network-first** → cache → `/offline` fallback |
| Same-origin static assets | **Stale-while-revalidate** |
| Cross-origin assets (images) | **Stale-while-revalidate** |
| `/api/*` | Never cached (AI needs the network) |

On install, the app shell (`/`, manifest, icons, `/offline`) is precached. `activate` purges old cache versions; `skipWaiting` + `clients.claim` take control immediately.

## Offline behavior

- The app shell and previously visited pages render offline.
- `/offline` (`src/app/offline/page.jsx`) is a branded fallback with a retry button.
- AI features (question generation, match analysis, interview chat) require a connection by design.

## Icons

Generated from the original `tip.png` (320×320) with `sips`:

```
public/icons/prepio-192.png          (192×192)
public/icons/prepio-512.png          (512×512)
public/icons/apple-touch-icon.png    (180×180)
```

## Verifying

```bash
npm run build && npm start
```

- DevTools → Application → Manifest (no errors, installable badge).
- DevTools → Application → Service Workers (activated).
- Lighthouse PWA audit for a full report.
