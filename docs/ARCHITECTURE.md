# Architecture

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 15 (App Router, RSC + client components) |
| UI | React 19, Tailwind CSS 4, CSS variables (light/dark/system theming) |
| State | React state + `localStorage` persistence |
| AI | OpenRouter API (default model `openai/gpt-4o-mini`, configurable via `AI_MODEL`) |
| File parsing | `pdfjs-dist` (PDF) + `mammoth` (DOCX) — lazy-loaded client-side |
| Export | `jspdf` (PDF), `docx` (DOCX) — client-side |
| Testing | Jest + React Testing Library (jsdom) |
| Linting | ESLint (`next/core-web-vitals`) |
| CI/CD | GitHub Actions (`.github/workflows/ci.yml`) |
| PWA | Custom service worker (`public/sw.js`) + web app manifest |

## Folder Structure

```
prepio/
├── docs/                        # All project documentation (.md)
├── public/
│   ├── sw.js                    # Service worker (offline app shell)
│   ├── manifest.json            # PWA manifest (installability)
│   └── icons/                   # Generated PWA icons (192/512/apple-touch)
└── src/
    ├── app/
    │   ├── layout.js            # Root layout, metadata, JSON-LD, PWAInstaller
    │   ├── page.jsx             # Landing: hero, features, how-it-works, Form
    │   ├── questions/           # Practice session (MCQ, timer, scoring)
    │   ├── dashboard/           # Progress, history, bookmarks, briefings, plan
    │   ├── match/               # Job Match Analyzer + tailored CV export
    │   ├── interview/           # AI chat mock interviewer
    │   ├── profile/             # Resume upload / paste / edit
    │   ├── resources/           # Curated learning hub
    │   ├── offline/             # Offline fallback page
    │   └── api/                 # All API routes (see API.md)
    ├── components/              # Header, Form, PWAInstaller, briefing/plan cards…
    ├── hooks/                   # useKeyboardShortcuts
    ├── lib/                     # storage, resume, job history, AI, exporters, companies
    ├── utils/                   # fetchQuestions, parseResumeFile
    └── assets/
```

## Key Design Decisions

- **No backend database.** All user data (sessions, bookmarks, resume, job analyses, preferences) lives in `localStorage`. The only server component is the AI proxy. This keeps the app private, free to host, and fast.
- **Single AI gateway (`src/lib/ai.js`).** Every feature talks to OpenRouter through `runAI` / `runJsonAI`, with a shared `parseJsonContent` that recovers JSON from markdown-fenced or prose-wrapped AI output.
- **Client-side parsing & export.** `pdfjs-dist`, `mammoth`, `jspdf`, and `docx` are dynamic-imported so they never bloat the initial bundle; parsing/export only loads when used.
- **Server-rendered + indexable.** All marketing routes ship SSR HTML for SEO; interactive routes are wrapped in `Suspense` with a `Loading` fallback.
- **Theme no-FOUC.** A tiny inline script in `layout.js` applies the saved theme before first paint.

## Data Flow

1. **Questions**: `Form` → `/questions?params` → `fetchQuestions` → `/api/generateQuestions` → OpenRouter → validated JSON.
2. **Resume**: `ProfilePage` upload/paste → `parseResumeFile` (client) → `/api/parseResume` (AI structuring) → editable form → `lib/resume.js` (localStorage).
3. **Job match**: `MatchPage` → `/api/jobMatch` (AI analysis) → results UI → export via `lib/exportPdf` / `lib/exportDocx`; history via `lib/jobMatchHistory.js`.
4. **Interview**: `InterviewPage` chat → `/api/interview` (stateless; full message history sent each turn).
5. **Plan/Briefing**: `DashboardPage` cards → `/api/practicePlan` / `/api/dailyBriefing`.
