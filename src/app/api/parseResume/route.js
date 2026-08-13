import { NextResponse } from "next/server"
import { runJsonAI } from "@/lib/ai"
import { normalizeResume } from "@/lib/resume"
import { basicParseResume } from "@/lib/basicResumeParser"

export const maxDuration = 120

/* Fast, non-reasoning free model — resume extraction doesn't need a slow
   reasoning model. Falls back to the rotating free chain on rate limits. */
const PARSE_MODEL = process.env.PARSE_MODEL || "nvidia/nemotron-3-nano-30b-a3b:free"

const SYSTEM = `You are an expert resume parser. Convert raw resume/CV text into a clean structured JSON object. Extract as much detail as possible and be faithful to the source — never invent experience, companies, degrees, or skills that are not present in the text.

Return ONLY valid JSON in exactly this shape:
{
  "fullName": "",
  "title": "current or most recent job title",
  "email": "",
  "phone": "",
  "location": "city, country",
  "website": "",
  "linkedin": "",
  "github": "",
  "summary": "2-3 sentence professional summary",
  "skills": ["skill1", "skill2"],
  "experience": [{ "role": "", "company": "", "startDate": "", "endDate": "", "description": "keep details" }],
  "education": [{ "school": "", "degree": "", "field": "", "startDate": "", "endDate": "" }],
  "projects": [{ "name": "", "description": "", "tech": "" }],
  "certifications": [{ "name": "", "issuer": "", "year": "" }]
}`

export async function POST(req) {
  const body = await req.json().catch(() => ({}))
  const rawText = String(body.rawText || "").trim()

  if (rawText.length < 20) {
    return NextResponse.json({ error: "Resume text is too short to analyze. Please upload or paste a complete resume." }, { status: 400 })
  }

  try {
    const parsed = await runJsonAI({
      system: SYSTEM,
      user: `Parse this resume:\n\n"""\n${rawText.slice(0, 8000)}\n"""`,
      temperature: 0.2,
      model: PARSE_MODEL,
      // Fast model first; if it 429s, the free chain rotates. The hard
      // deadlineMs caps the WHOLE chain (models × retries) so a busy pool can
      // never keep the user waiting for minutes — the client already shows an
      // on-device structure instantly and this call just polishes it.
      timeoutMs: 45_000,
      deadlineMs: 60_000,
      maxTokens: 5000,
    })
    const resume = normalizeResume(parsed || {})
    return NextResponse.json({ resume })
  } catch (error) {
    console.error("parseResume error:", error)
    // Graceful fallback: return a rough heuristic structure so mobile users
    // are never blocked when the AI endpoint is flaky or unreachable.
    const resume = normalizeResume(basicParseResume(rawText))
    return NextResponse.json({ resume, fallback: true })
  }
}
