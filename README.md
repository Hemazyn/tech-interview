# ⚡ Prepio

> **AI Interview Prep & Job Match** — generate role-specific practice questions, run a live AI mock interview, paste any job description to get your real match score, and export a tailored CV as PDF or DOCX. Installable PWA, offline-ready, fully private (your data never leaves your browser).

[![Next.js](https://img.shields.io/badge/Next.js%2015-black?style=flat-square&logo=next.js&logoColor=white)](https://nextjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-38bdf8?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Jest](https://img.shields.io/badge/Jest%20%2B%20RTL-15c213?style=flat-square&logo=jest&logoColor=white)](https://jestjs.io/)
[![PWA](https://img.shields.io/badge/PWA-Installable-8b5cf6?style=flat-square)](docs/PWA.md)
[![CI](https://img.shields.io/badge/CI-GitHub%20Actions-2088ff?style=flat-square&logo=githubactions&logoColor=white)](.github/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](LICENSE)

## ✨ Highlights

- 🤖 **AI question practice** — role/field/experience-aware MCQs with timer, scoring, explanations, and company focus mode
- 🎯 **Job Match Analyzer** — paste any job description → honest success-rate score, strengths/gaps, intense interview questions
- 📄 **Tailored CV export** — rewritten summary & bullets, exported as **PDF** or **DOCX** (+ question study sheets)
- 💬 **AI mock interviewer** — live chat interviews in 5 styles, with scoring and follow-ups
- 📅 **Daily company heads-up + weekly practice plan** — AI briefings tuned to your target companies and weak areas
- 📱 **Installable PWA** — offline app shell, mobile-first responsive design
- 🔎 **SEO & CI-ready** — dynamic metadata, JSON-LD, sitemap, Jest suite, lint gate, GitHub Actions

## 🚀 Quick start

```bash
git clone https://github.com/Hemazyn/tech-interview.git
cd tech-interview
npm install
# create .env.local with: OPENROUTER_API_KEY=your_key
npm run dev
```

Open http://localhost:3000 🎉

## 📚 Documentation

**All project documentation lives in the [`docs/`](./docs) folder:**

| Document | Contents |
| --- | --- |
| [docs/README.md](./docs/README.md) | Documentation index |
| [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) | Stack, structure, design decisions |
| [docs/DEVELOPMENT.md](./docs/DEVELOPMENT.md) | Setup, scripts, testing, CI/CD |
| [docs/FEATURES.md](./docs/FEATURES.md) | Every feature explained |
| [docs/API.md](./docs/API.md) | API routes & AI prompt contracts |
| [docs/JOB_MATCH.md](./docs/JOB_MATCH.md) | Job match + CV export deep dive |
| [docs/PWA.md](./docs/PWA.md) | PWA setup & offline strategy |

## 🧰 Stack

Next.js 15 · React 19 · Tailwind CSS 4 · OpenRouter AI · `pdfjs-dist` + `mammoth` (parsing) · `jspdf` + `docx` (export) · Jest + RTL · GitHub Actions

## 🧑‍💻 Author

**Emmanuel Tofunmi** — Frontend Engineer & AI enthusiast

- 🌐 [iamtofunmi.vercel.app](https://iamtofunmi.vercel.app/) · 💼 [LinkedIn](https://www.linkedin.com/in/devemma) · 🐙 [GitHub](https://github.com/Hemazyn) · 📧 immanueltofunmi@gmail.com

## 📄 License

MIT — feel free to use and adapt.

---

**Made with ❤️ by Emmanuel Tofunmi**
