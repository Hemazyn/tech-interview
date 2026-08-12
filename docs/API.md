# API Routes

All routes are Next.js App Router route handlers proxying to the OpenRouter chat API. Shared helpers live in `src/lib/ai.js`:

- `runAI({ messages, model?, temperature?, maxTokens? })` → string
- `runJsonAI({ system, user, ... })` → parsed JSON object (or null)
- `parseJsonContent(content)` → recovers JSON from fenced/prose-wrapped output

The default model is `openai/gpt-4o-mini`, overridable with the `AI_MODEL` env var.

---

## `GET /api/generateQuestions`

Query params: `role`, `field`, `experience`, `category`, `difficulty`, `numQuestions`, optional `company`.

Returns `{ questions: [{ id, question, options[4], correctAnswer, explanation, category, difficulty }] }`.

- Company focus injects interview-culture framing into the prompt.
- Output is validated: every answer must match an option; invalid entries are repaired or dropped.

## `POST /api/parseResume`

Body: `{ rawText }`.

Returns `{ resume: { fullName, title, email, phone, location, website, linkedin, github, summary, skills[], experience[], education[], projects[], certifications[] } }`.

- AI extracts structure from raw resume text; the result is normalized with `normalizeResume`.
- 400 if the text is too short; 500 on AI failure.

## `POST /api/jobMatch`

Body: `{ jobDescription, company?, resume, rawText? }`.

Returns `{ analysis: { jobTitle, company, matchScore (0-100), verdict, strengths[], gaps[], questions[], tailoredResume: { summary, bullets[], keywords[] }, tailoredCv: { profile, coverLetter, highlights[] }, recommendations[] } }`.

- The prompt (see `src/app/api/jobMatch/route.js`) demands honest scoring, specific strengths/gaps, 10-12 questions (majority deeply technical for the role) with sample answers, a rewritten resume payload, and a full tailored CV with cover letter and highlights.
- `matchScore` is clamped to 0–100; all arrays are capped.

## `POST /api/interview`

Body: `{ messages: [{ role, content }], context: { role, company?, style?, resumeSummary? } }`.

Returns `{ reply }` — plain conversational text from the interviewer.

- Stateless: the client sends the full message history (last 12 messages).
- `style` ∈ `balanced | technical | behavioral | stress | friendly`.

## `POST /api/practicePlan`

Body: `{ weakFields[], strengths[], stats, preferences }`.

Returns `{ plan: { strategy, days: [{ day, focus, duration, tasks[] }] } }` (7 days).

## `POST /api/dailyBriefing`

Body: `{ companies[], weakAreas[] }`.

Returns `{ briefing: { date, headline, tips[], companies: [{ name, headsUp, whatToReview }] } }`.

- Intended to be fetched once per day and cached client-side (`prepio_daily_briefing` key).

## Error handling

Every route returns `{ error: string }` with an appropriate status code (400 validation, 500 AI/network). The client surfaces these via Notiflix toasts and inline error banners.
