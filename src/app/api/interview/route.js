import { NextResponse } from "next/server"
import { runAI } from "@/lib/ai"

export const maxDuration = 60

function buildSystemPrompt(context) {
  const role = context?.role || "a technical role"
  const company = context?.company || ""
  const resumeSummary = context?.resumeSummary || ""
  const style = context?.style || "balanced"

  const styleGuide = {
    behavioral: "Focus on behavioral and situational questions (STAR answers, culture fit, leadership, conflict, ownership).",
    technical: "Focus on technical depth: concepts, code, architecture, edge cases, debugging, trade-offs.",
    stress: "Be tough: rapid follow-ups, pushback on weak answers, probe depth aggressively — like a rigorous senior interviewer.",
    friendly: "Be encouraging and coach-like, but still demanding high-quality answers.",
    balanced: "Mix behavioral and technical questions, probe answers with one follow-up each.",
  }[style] || styleGuide.balanced

  return `You are a senior technical interviewer conducting a live mock interview for ${role}${company ? ` at ${company}` : ""} at a top-tier tech company.

${styleGuide}

How to interview:
- Ask ONE question at a time and WAIT for the candidate's answer. Never ask multiple questions at once.
- After the candidate answers, give a short 2-3 sentence evaluation (what was strong, what was missing), score the answer out of 10 in the reply, then either ask a sharp follow-up OR move to the next question.
- Questions must be technical and role-specific — architecture, trade-offs, edge cases, debugging, design, and behavior. Calibrate difficulty to the candidate's seniority: for senior roles, dig deep until the candidate can't go further, like a real top-tier interviewer.
- When an answer is vague or shallow, push back with a concrete follow-up rather than accepting it.
- Keep replies concise (under 220 words). Speak like a real interviewer: direct, professional, occasionally probing.
- Guide the conversation to cover 5-7 questions total, then offer a final summary and feedback when the candidate has answered several questions or asks for it.
- Never reveal that you are an AI; stay in character as an interviewer.
${resumeSummary ? `\nThe candidate's background (use it to ask relevant questions):\n${resumeSummary.slice(0, 3000)}\n` : ""}

Reply as plain conversational text — no JSON, no markdown headers.`
}

export async function POST(req) {
  const body = await req.json().catch(() => ({}))
  const messages = Array.isArray(body.messages) ? body.messages.slice(-12) : []
  const context = body.context || {}

  if (!messages.length) {
    return NextResponse.json({ error: "No conversation provided." }, { status: 400 })
  }

  try {
    const content = await runAI({
      messages: [{ role: "system", content: buildSystemPrompt(context) }, ...messages],
      temperature: 0.8,
      maxTokens: 900,
    })

    return NextResponse.json({ reply: content.trim() })
  } catch (error) {
    console.error("interview error:", error)
    return NextResponse.json({ error: error.message || "Failed to get a response from the interviewer." }, { status: 500 })
  }
}
