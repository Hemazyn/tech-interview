import { NextResponse } from "next/server"
import { runJsonAI } from "@/lib/ai"

export const maxDuration = 60

const SYSTEM = `You are an expert study coach. Build a personalized 7-day interview preparation plan based on the candidate's weak areas, strongest areas, and preferences.

Rules:
- Each day has a clear focus, 2-4 concrete tasks, and a realistic duration in minutes.
- Prioritize the candidate's WEAK areas early in the week, balanced with review of strong areas.
- Tasks must be specific and actionable (e.g., "Redo 5 medium array problems on LeetCode", "Practice STAR stories for leadership conflicts", "Review database indexing trade-offs").
- Include one mock-interview day and one rest/review day.

Return ONLY valid JSON:
{
  "strategy": "2-3 sentence overall strategy",
  "days": [
    { "day": "Monday", "focus": "", "duration": "45 min", "tasks": ["", ""] }
  ]
}`

export async function POST(req) {
  const body = await req.json().catch(() => ({}))
  const weakFields = Array.isArray(body.weakFields) ? body.weakFields : []
  const strengths = Array.isArray(body.strengths) ? body.strengths : []
  const stats = body.stats || {}
  const preferences = body.preferences || {}

  const context = {
    weak: weakFields.slice(0, 3),
    strong: strengths.slice(0, 3),
    avgAccuracy: stats.avgAccuracy ?? "unknown",
    totalQuestions: stats.totalQuestions ?? 0,
    favoriteDifficulty: preferences.defaultDifficulty || "medium",
  }

  try {
    const parsed = await runJsonAI({
      system: SYSTEM,
      user: `Candidate profile:\n${JSON.stringify(context, null, 2)}\n\nGenerate the 7-day plan.`,
      temperature: 0.5,
      maxTokens: 2500,
    })

    const days = Array.isArray(parsed?.days) ? parsed.days.slice(0, 7) : []
    if (!days.length) {
      return NextResponse.json({ error: "The AI returned an incomplete plan. Please try again." }, { status: 500 })
    }

    return NextResponse.json({ plan: { strategy: String(parsed.strategy || ""), days } })
  } catch (error) {
    console.error("practicePlan error:", error)
    return NextResponse.json({ error: error.message || "Failed to generate the practice plan." }, { status: 500 })
  }
}
