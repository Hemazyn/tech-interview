import { NextResponse } from "next/server"
import { runAI, parseJsonContent } from "@/lib/ai"

export async function GET(req) {
  const { searchParams } = new URL(req.url)
  const role = searchParams.get("role")
  const field = searchParams.get("field")
  const experience = searchParams.get("experience")
  const category = searchParams.get("category")
  const difficulty = searchParams.get("difficulty")
  const numQuestions = searchParams.get("numQuestions") || 5
  const company = searchParams.get("company")

  const companyNote = company
    ? `\n\nINTERVIEW-STYLE FOCUS: This candidate is targeting ${company}. Frame questions and answer expectations around ${company}'s known interview culture (e.g., for Google emphasize algorithms & scale; for Amazon emphasize Leadership Principles & ownership; for Meta emphasize product sense & speed; for Apple emphasize craft, quality and integration; for Microsoft emphasize collaboration & problem-solving). Where relevant, reference ${company}-style scenarios.\n`
    : ""

  const prompt = `You are an expert tech interviewer at a top-tier (MAMAA / MANGOS) company. Generate exactly ${numQuestions} multiple-choice interview questions for a "${experience}" level "${role}" in the "${field}" domain.${companyNote}

Category: "${category}"
Difficulty: "${difficulty}"

DEPTH REQUIREMENTS:
- Ask like a rigorous, senior interviewer: questions must be genuinely challenging and technical for the stated experience level — include trick questions, edge cases, trade-offs, debugging scenarios, performance, security, and architecture/system design where relevant to the role.
- For senior levels, avoid surface-level recall. Require real reasoning and practical engineering judgment.
- Every question must be answerable from deep domain knowledge, not trivia.

STRICT RULES:
1. Every question MUST be multiple choice with exactly 4 options
2. Every question MUST have exactly one correct answer
3. The "correctAnswer" field MUST exactly match one of the strings in the "options" array
4. Include a brief "explanation" for why the correct answer is right
5. Include "category" and "difficulty" for each question
6. Return ONLY valid JSON, no markdown, no code blocks, no extra text

Required JSON format:
{
  "questions": [
    {
      "question": "What is...?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": "Option A",
      "explanation": "Option A is correct because...",
      "category": "${category}",
      "difficulty": "${difficulty}"
    }
  ]
}

Generate ${numQuestions} questions now.`.trim()

  try {
    const content = await runAI({
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      maxTokens: 4200,
    })

    const parsed = parseJsonContent(content)

    if (!parsed?.questions || !Array.isArray(parsed.questions)) {
      return NextResponse.json({ error: "Invalid response structure" }, { status: 500 })
    }

    const validatedQuestions = parsed.questions
      .map((q, index) => {
        if (!q.question || !q.options || !q.correctAnswer) return null
        if (!Array.isArray(q.options) || q.options.length < 2) return null

        if (!q.options.includes(q.correctAnswer)) {
          const match = q.options.find((opt) => opt.toLowerCase().includes(q.correctAnswer.toLowerCase()) || q.correctAnswer.toLowerCase().includes(opt.toLowerCase()))
          if (match) {
            q.correctAnswer = match
          } else {
            q.correctAnswer = q.options[0]
          }
        }

        return {
          id: index + 1,
          question: q.question,
          options: q.options,
          correctAnswer: q.correctAnswer,
          explanation: q.explanation || "No explanation provided.",
          category: q.category || category,
          difficulty: q.difficulty || difficulty,
        }
      })
      .filter(Boolean)

    if (validatedQuestions.length === 0) {
      return NextResponse.json({ error: "No valid questions after validation" }, { status: 500 })
    }

    return NextResponse.json({ questions: validatedQuestions }, { status: 200, headers: { "Content-Type": "application/json" } })
  } catch (error) {
    console.error("generateQuestions error:", error)
    return NextResponse.json({ error: error.message || "Failed to generate questions" }, { status: 500 })
  }
}
