import { NextResponse } from "next/server"

export async function GET(req) {
  const { searchParams } = new URL(req.url)
  const role = searchParams.get("role")
  const field = searchParams.get("field")
  const experience = searchParams.get("experience")
  const category = searchParams.get("category")
  const difficulty = searchParams.get("difficulty")
  const numQuestions = searchParams.get("numQuestions") || 5

  const prompt = `You are an expert tech interviewer. Generate exactly ${numQuestions} multiple-choice interview questions for a "${experience}" level "${role}" in the "${field}" domain.

Category: "${category}"
Difficulty: "${difficulty}"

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
    const completion = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-3.5-turbo",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7,
      }),
    })

    const data = await completion.json()

    if (!data?.choices?.length) {
      return NextResponse.json({ error: "No questions generated" }, { status: 500 })
    }

    let content = data.choices[0].message.content.trim()

    content = content.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "")

    try {
      const parsed = JSON.parse(content)

      if (!parsed.questions || !Array.isArray(parsed.questions)) {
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
    } catch (err) {
      console.error("JSON parse error:", err, "Raw content:", content)
      return NextResponse.json({ error: "Invalid JSON from AI" }, { status: 500 })
    }
  } catch (error) {
    console.error("API Error:", error)
    return NextResponse.json({ error: "Failed to generate questions" }, { status: 500 })
  }
}
