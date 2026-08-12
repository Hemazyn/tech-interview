# 📚 Prepio Documentation

> **Prepio** — AI Interview Prep & Job Match. This folder is the single source of truth for project documentation. All documents are Markdown (`.md`).

## Index

| Document | What it covers |
| --- | --- |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | Tech stack, folder structure, data flow, and key design decisions |
| [DEVELOPMENT.md](./DEVELOPMENT.md) | Setup, environment variables, scripts, testing, linting, CI/CD |
| [FEATURES.md](./FEATURES.md) | Every user-facing feature and how it works |
| [API.md](./API.md) | All internal API routes, payloads, and AI prompt contracts |
| [JOB_MATCH.md](./JOB_MATCH.md) | Deep dive on the Job Match Analyzer + tailored resume & CV export |
| [PWA.md](./PWA.md) | Installable PWA setup: manifest, service worker, offline behavior |
| [DEPLOYMENT.md](./DEPLOYMENT.md) | Deploying from GitHub without Vercel: Render, Railway, GitHub Pages trade-offs |

## Quick links

- **Home**: https://tipprep.vercel.app/
- **Repository**: https://github.com/Hemazyn/tech-interview
- **Root README**: [../README.md](../README.md)

## About Prepio

Prepio is a full-stack Next.js PWA that helps engineers prepare for interviews:

1. **Practice** — AI-generated role-specific multiple-choice questions with timer, scoring, and explanations.
2. **Match** — paste any job description, get an honest success-rate score against your resume, gaps to close, and intense interview questions.
3. **Tailor** — export a role-optimized CV as **PDF** or **DOCX**, plus a study sheet of the expected questions.
4. **Interview** — a live AI mock interviewer that asks, probes, and scores your answers.
5. **Stay sharp** — a daily company heads-up briefing and a personalized weekly practice plan.

Everything user-generated is stored in `localStorage` on the user's device — no accounts, no server-side databases, fully private by design.
