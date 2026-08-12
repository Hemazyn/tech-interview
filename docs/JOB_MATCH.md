# Job Match Analyzer

## What it does

The user pastes a **job description** (LinkedIn, careers page, anywhere). Prepio:

1. Computes an honest **match score (0–100)** by weighing the resume against the job's requirements.
2. Explains the **verdict** in plain language.
3. Lists **strengths** (what already fits) and **gaps** (missing/weak requirements) with concrete how-to-improve actions.
4. Generates **8–10 intense interview questions** tailored to the role *and* the candidate's gaps — each with topic, difficulty, "why they ask", and a strong sample answer.
5. Builds a **tailored resume**: rewritten professional summary, keywords to feature, and rewritten achievement bullets for existing experience.
6. Builds a **tailored CV**: a career profile paragraph, a 3-paragraph cover letter, and ranked achievement highlights.
7. Exports **both** documents as **PDF** or **DOCX** (and the questions as a study sheet).

## How the analysis is produced

`src/app/api/jobMatch/route.js` sends:

- The raw job description (truncated to 10k chars).
- A compact serialization of the structured resume (`resumeToText` in `src/lib/resume.js`), optionally including the original raw resume text.
- An optional target company for interview-style framing.

The AI returns strict JSON, which is sanitized (score clamped 0–100, arrays capped: 8 strengths, 8 gaps, 12 questions, 6 bullets, 10 keywords, 8 highlights, 5 recommendations).

## Export pipeline

`MatchPage` builds a single `cvPayload` object (name, title, contact, summary, skills, experience with rewritten points, education, projects, certifications) shared by both exporters:

- **PDF** — `src/lib/exportPdf.js` (`exportResumePdf`, `exportStudySheetPdf`) using `jspdf`; A4, custom layout, multi-page safe.
- **DOCX** — `src/lib/exportDocx.js` (`exportResumeDocx`, `exportStudySheetDocx`) using the `docx` package; headings, bullets, styled runs.

Filenames follow `{name}-{job-title}-cv.{pdf|docx}`.

## History & compare

Each analysis can be saved to `localStorage` (`prepio_job_analyses`, capped at 20) via `src/lib/jobMatchHistory.js`. The Match page lists them with scores; ticking any two opens a **side-by-side comparison** (score, top strengths, top gaps) so users can compare roles over time.

## Success-rate interpretation

| Score | Meaning |
| --- | --- |
| 80–100 | Strong fit — apply with confidence |
| 60–79 | Good fit — sharpen the gaps first |
| 40–59 | Partial fit — close gaps before applying |
| 0–39 | Low fit — follow the recommendations |
