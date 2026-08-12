import { NextResponse } from "next/server"
import { runJsonAI } from "@/lib/ai"

export const maxDuration = 60

const SYSTEM = `You are a career intelligence analyst for ambitious software engineers. Produce a short "daily heads-up" briefing about the target companies the candidate is interested in.

Rules:
- One headline sentence summarizing today's most useful insight for the candidate.
- 3 concise tips: things to be aware of today — e.g., hiring signals, common interview pitfalls at these companies, what reviewers look for, salary/leveling context, or industry trends relevant to getting hired there.
- For each company: a "headsUp" (1-2 sentences: what to know right now, such as interview format quirks, hiring bar signals, notable tech bets) and "whatToReview" (a 1-sentence topic to study for that company's interviews).
- Be specific and current-sounding; never invent exact news dates. Keep the whole briefing under 450 words.
- If the candidate provided their weakest skills, weave one tip about closing that gap.

Return ONLY valid JSON:
{
  "headline": "",
  "tips": ["", "", ""],
  "companies": [{ "name": "", "headsUp": "", "whatToReview": "" }]
}`

export async function POST(req) {
  const body = await req.json().catch(() => ({}))
  const companies = Array.isArray(body.companies) ? body.companies.filter(Boolean).slice(0, 5) : []
  const weakAreas = Array.isArray(body.weakAreas) ? body.weakAreas.slice(0, 3) : []

  if (!companies.length) {
    return NextResponse.json({ error: "No target companies selected. Add companies in your preferences." }, { status: 400 })
  }

  try {
    const parsed = await runJsonAI({
      system: SYSTEM,
      user: `Target companies: ${companies.join(", ")}\n${weakAreas.length ? `Weakest areas to coach: ${weakAreas.join(", ")}` : ""}`,
      temperature: 0.7,
      maxTokens: 1200,
    })

    const briefing = {
      date: new Date().toISOString(),
      headline: String(parsed?.headline || ""),
      tips: Array.isArray(parsed?.tips) ? parsed.tips.slice(0, 4) : [],
      companies: Array.isArray(parsed?.companies) ? parsed.companies.slice(0, 5) : [],
    }

    if (!briefing.tips.length && !briefing.companies.length) {
      return NextResponse.json({ error: "The AI returned an empty briefing. Please try again." }, { status: 500 })
    }

    return NextResponse.json({ briefing })
  } catch (error) {
    console.error("dailyBriefing error:", error)
    return NextResponse.json({ error: error.message || "Failed to generate today's briefing." }, { status: 500 })
  }
}
