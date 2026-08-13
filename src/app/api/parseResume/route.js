import { NextResponse } from "next/server"
import { runJsonAI } from "@/lib/ai"
import { normalizeResume } from "@/lib/resume"
import { basicParseResume } from "@/lib/basicResumeParser"

export const maxDuration = 60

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
      user: `Parse this resume:\n\n"""\n${rawText.slice(0, 12000)}\n"""`,
      temperature: 0.2,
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
