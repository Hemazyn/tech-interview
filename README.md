# ⚡ Tech Interview Prep (TIP)

> AI-powered technical interview training — generate role-specific, multi-choice interview questions with AI, answer under a timer, and track your progress over time.

[![Next.js](https://img.shields.io/badge/Next.js%2015-black?style=flat-square&logo=next.js&logoColor=white)](https://nextjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-38bdf8?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Jest](https://img.shields.io/badge/Jest%20%2B%20RTL-15c213?style=flat-square&logo=jest&logoColor=white)](https://jestjs.io/)
[![CI](https://img.shields.io/badge/CI-GitHub%20Actions-2088ff?style=flat-square&logo=githubactions&logoColor=white)](.github/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](LICENSE)

A full-stack Next.js application that generates customized technical interview questions and answers based on your role, field, experience level, category, and difficulty — powered by the **OpenRouter AI API**. Built with a strong focus on **SEO**, **testing**, and **CI/CD** so it ships like production software at top-tier (MAMAA & MANGOS) engineering organizations.

---

## ✨ Features

- 🤖 **AI-powered question generation** — role-, field-, category-, and difficulty-aware questions via OpenRouter (GPT)
- 📝 **Full practice experience** — timer, scoring, explanations, mark-for-review, and per-question notes
- ⌨️ **Keyboard shortcuts** — navigate, mark, and submit without touching the mouse
- 📊 **Dashboard** — session history, day streaks, 30-day activity heatmap, and strongest/weakest areas
- 🔖 **Bookmarks** — save questions for later review
- 🎨 **Theming** — light / dark / system modes with a persisted preference
- 🔗 **Resources page** — curated practice platforms, system design guides, frontend deep dives, behavioral frameworks, and direct career links to **MAMAA & MANGOS** companies
- 🔎 **SEO-ready** — dynamic metadata, Open Graph/Twitter cards, JSON-LD structured data, sitemap, and robots.txt
- ✅ **Tested & CI-protected** — Jest + React Testing Library suite, lint gate, and a GitHub Actions pipeline

## 🧰 Tech Stack

| Layer        | Technology                                                            |
| ------------ | --------------------------------------------------------------------- |
| Framework    | [Next.js 15 (App Router)](https://nextjs.org/)                        |
| UI           | React 19, [Tailwind CSS](https://tailwindcss.com/), CSS variables     |
| State        | React state + `localStorage` persistence                              |
| AI           | [OpenRouter API](https://openrouter.ai/) (`gpt-3.5-turbo`)            |
| Testing      | [Jest](https://jestjs.io/), [React Testing Library](https://testing-library.com/) |
| Linting      | ESLint (`next/core-web-vitals`)                                       |
| CI/CD        | GitHub Actions                                                        |
| Deployment   | [Vercel](https://vercel.com/) (recommended)                           |

## 🚀 Getting Started

### 1. Prerequisites

- **Node.js 18.18+** (Node 20+ recommended) and npm

### 2. Clone & install

```bash
git clone https://github.com/Hemazyn/tech-interview.git
cd tech-interview
npm install
```

### 3. Environment variables

Create a `.env.local` file in the project root:

```bash
# Required — get a key at https://openrouter.ai/
OPENROUTER_API_KEY=your_openrouter_api_key
```

### 4. Run it

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) 🎉

## 📜 Scripts

| Script                | Description                                        |
| --------------------- | -------------------------------------------------- |
| `npm run dev`         | Start the development server                       |
| `npm run build`       | Create an optimized production build               |
| `npm start`           | Serve the production build                         |
| `npm run lint`        | Lint the codebase with ESLint                      |
| `npm test`            | Run the Jest test suite once                       |
| `npm run test:watch`  | Run tests in watch mode                            |
| `npm run test:coverage` | Run tests with coverage reporting                |

## 🧪 Testing

The project uses **Jest** (via `next/jest`) with **React Testing Library** and **jsdom**. Tests live next to the code they cover (`*.test.js(x)`).

### Coverage areas

- **`src/lib/storage.js`** — sessions, bookmarks, preferences, streaks, and aggregate stats
- **`src/utils/fetchQuestions.js`** — API request construction and error handling
- **`src/components/Form.jsx`** — field validation, disabled-submit gating, and query-string routing
- **`src/components/Header.jsx`** — navigation and theme switcher rendering
- **`src/components/Loading.jsx`** — default and custom messages

### Run the suite

```bash
npm test                 # once
npm run test:watch       # watch mode
npm run test:coverage    # with coverage report
```

> **Note:** `jest.setup.js` provides jsdom polyfills for `crypto.randomUUID`, `scrollIntoView`, and `matchMedia`.

## 🔎 SEO

This app follows production SEO best practices out of the box:

- **Dynamic metadata** — per-route titles/descriptions; the `/questions` page generates metadata from the current session's role and settings
- **Open Graph & Twitter cards** — rich link previews for sharing
- **JSON-LD structured data** — `WebSite` and `Organization` schemas injected in the root layout for rich results
- **`/sitemap.xml`** — auto-generated sitemap (see `src/app/sitemap.js`)
- **`/robots.txt`** — crawl rules + sitemap reference (see `src/app/robots.js`)
- **Canonical URLs**, mobile `viewport` meta, and theme color
- **Fully server-rendered** — all pages ship indexable HTML (no client-only shell), with a no-FOUC theme boot script
- **Performance-minded** — the landing page renders content immediately (no artificial splash delays) for strong LCP

## 🔁 CI/CD

A GitHub Actions workflow (`.github/workflows/ci.yml`) runs on every push and pull request to `main` / `new-update`:

1. **Install** dependencies with `npm ci`
2. **Lint** — `npm run lint`
3. **Test** — `npm test -- --ci`
4. **Build** — `npm run build` (uses `OPENROUTER_API_KEY` from repository secrets)

The build gate can be added to a protected branch's required checks to guarantee nothing broken merges.

## 📚 Resources Page

Visit **`/resources`** (linked in the header) for a curated interview-prep hub:

- Practice platforms (LeetCode, NeetCode, HackerRank, Interviewing.io, Pramp…)
- Algorithms & data structures (Big-O cheat sheet, Grokking Algorithms…)
- System design (System Design Primer, ByteByteGo, DDIA…)
- Frontend deep dive (MDN, web.dev, roadmap.sh, React & Next.js docs…)
- Behavioral & career (STAR method, Cracking the Coding Interview, Levels.fyi…)
- **Company career pages** for the benchmark set — **MAMAA** (Meta, Apple, Microsoft, Amazon, Alphabet) and **MANGOS** (NVIDIA, OpenAI, Anthropic, SpaceX)

## 📁 Folder Structure

```
└── 📁 tech-interview
    ├── .github/workflows/ci.yml      # CI pipeline (lint · test · build)
    ├── jest.config.js                # Jest config (next/jest, jsdom)
    ├── jest.setup.js                 # jest-dom + jsdom polyfills
    ├── public/                       # manifest.json, icons, og assets
    └── src
        ├── app/
        │   ├── layout.js             # Root layout, metadata, JSON-LD
        │   ├── page.jsx              # Landing page (hero + form)
        │   ├── robots.js             # /robots.txt
        │   ├── sitemap.js            # /sitemap.xml
        │   ├── api/generateQuestions/route.js  # OpenRouter proxy
        │   ├── questions/            # Practice session (dynamic metadata)
        │   ├── dashboard/            # Progress, history, bookmarks
        │   └── resources/            # Curated resource hub
        ├── components/               # Header, Form, Loading, modals, theme…
        ├── hooks/                    # useKeyboardShortcuts
        ├── lib/                      # localStorage persistence layer
        ├── utils/                    # fetchQuestions API client
        └── assets/                   # Static assets
```

## ☁️ Deployment

Deploy on [Vercel](https://vercel.com/) (or any platform supporting Next.js App Router):

1. Push this repo to GitHub
2. Import it in Vercel
3. Add `OPENROUTER_API_KEY` to the project's environment variables
4. Deploy 🚀

## 🧑‍💻 Author

**Emmanuel Tofunmi** — Frontend Engineer & AI enthusiast

- 🌐 Portfolio: [iamtofunmi.vercel.app](https://iamtofunmi.vercel.app/)
- 💼 LinkedIn: [linkedin.com/in/devemma](https://www.linkedin.com/in/devemma)
- 🐙 GitHub: [github.com/Hemazyn](https://github.com/Hemazyn)
- 📧 Email: [immanueltofunmi@gmail.com](mailto:immanueltofunmi@gmail.com)

## 📄 License

This project is licensed under the **MIT License** — feel free to use and adapt!

---

**Made with ❤️ by Emmanuel Tofunmi**
