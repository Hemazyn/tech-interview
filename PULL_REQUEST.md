# 📦 Prepio Feature Release — PR Kit

Branch name, commit message, and pull request description for the working-tree changes on top of `seo-testing-resources`.

---

## 1. Branch name

```bash
feat/prepio-interview-suite
```

> Rationale: the current branch (`seo-testing-resources`) only covers SEO/testing/docs. This change is a major feature release — job match, mock interview, CV export, PWA — so it deserves its own feature branch.

```bash
# From the current branch, before staging anything:
git checkout -b feat/prepio-interview-suite
```

---

## 2. Commit message

```bash
feat: add AI job match, mock interview, CV export, and PWA support

Rebrand the app to Prepio and ship the full AI interview-prep suite:

- Add Job Match Analyzer (/match): AI match score, strengths/gaps,
  intense interview questions, tailored resume + cover letter,
  PDF/DOCX export, and local history with side-by-side compare
- Add live AI mock interview (/interview) with 5 interviewer styles,
  per-answer scoring, follow-ups, and end-of-session summary
- Add resume profile (/profile) with client-side PDF/DOCX/TXT parsing
  and AI structuring
- Add daily company briefing + weekly practice plan to the dashboard
- Ship installable PWA: manifest, service worker, offline page,
  install prompt, brand icons, and icon generation script
- Add project docs, brand assets, and new AI/storage/export libs
- Update deps (docx, jspdf, mammoth, pdfjs-dist) and tests
```

```bash
# Staging and committing:
git add -A
git commit -m "feat: add AI job match, mock interview, CV export, and PWA support"
```

---

## 3. Pull request description

> **Title:** `feat: add AI job match, mock interview, CV export, and PWA support`

### Summary

Rebrands the app to **Prepio** and turns it into a full AI interview-prep suite. Beyond the existing MCQ practice, users can now paste a job description to get an honest match score against their resume, run a live AI mock interview, manage a structured resume profile, and export a tailored CV as PDF or DOCX — all fully private (everything stays in `localStorage`).

### What's included

#### 🎯 Job Match Analyzer (`/match`)
- Paste any job description → AI match score (0–100), verdict, strengths, and gaps with how-to-improve.
- Generates 8–10 intense interview questions (topic, difficulty, "why they ask", sample answer).
- Produces a tailored resume **and** a full application CV (career profile, cover letter, ranked highlights).
- Export tailored documents and a question study sheet as **PDF** or **DOCX**.
- Saves analysis history locally; compare two analyses side-by-side.

#### 💬 AI Mock Interview (`/interview`)
- Live conversational interviewer with 5 styles: Balanced, Technical, Behavioral, Stress, Friendly.
- Asks one question at a time, scores each answer, asks follow-ups, and summarizes at the end.
- Optional company targeting; no conversation is stored.

#### 📄 Resume Profile (`/profile`)
- Upload PDF / DOCX / TXT resumes — parsed client-side (`pdfjs-dist`, `mammoth`) — or paste text.
- AI structures the text into an editable profile (personal info, summary, skills, experience, education, projects, certifications).
- Stored only in `localStorage`; only sent to the AI when you run an analysis.

#### 📅 Dashboard additions (`/dashboard`)
- **Daily Heads-Up**: pick target companies → once-per-day AI briefing with headline, tips, and per-company "what to review".
- **Weekly Practice Plan**: AI builds a 7-day study schedule from your weak areas.

#### 📱 PWA
- Installable via manifest + `beforeinstallprompt` installer; offline app shell via service worker; offline fallback page; brand icons + `npm run icons` generation script; PWA shortcuts to `/match` and `/profile`.

#### 🧰 Foundation
- New libs: `ai.js` (prompt/parsing helpers), `jobMatchHistory.js`, `resume.js`, `letter.js`, `exportPdf.js`, `exportDocx.js`, `downloadBlob.js`, `companies.js`.
- New API routes: `/api/jobMatch`, `/api/interview`, `/api/parseResume`, `/api/dailyBriefing`, `/api/practicePlan`.
- Docs suite in `docs/` (architecture, features, API, job match, PWA, deployment).
- Rebrand: name → `prepio`, new README, brand assets, updated manifest/layout/sitemap.

### Changed dependencies

- **Added:** `docx`, `jspdf`, `mammoth`, `pdfjs-dist`, `sharp`
- Config: raised Jest `testTimeout`, disabled in-build ESLint (lint still enforced by the dedicated CI gate)

### Testing

- `npm test` — suite extended with `ai.test.js`, `jobMatchHistory.test.js`, `resume.test.js` plus updated storage/component tests.
- `npm run lint`
- `npm run build`
- Manual: run a job match with the sample description, run a mock interview, upload a resume, export PDF/DOCX, install the PWA.

### Checklist

- [ ] Run `npm test`, `npm run lint`, `npm run build` locally
- [ ] Verify all API routes return valid JSON (use `OPENROUTER_API_KEY` in `.env.local`)
- [ ] Smoke-test offline mode (service worker) in Chrome DevTools
- [ ] Confirm no account/database added — data remains in `localStorage`

---

## Notes

- This file is a working draft and is **not** meant to be committed. Delete it before pushing, or keep it if you'd like it in the repo.
- Base branch: `seo-testing-resources` → target the PR at `main` (or the branch you merge into).
