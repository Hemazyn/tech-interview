const DEFAULT_MODEL = process.env.AI_MODEL || "openai/gpt-4o-mini"

/**
 * Single wrapper around the OpenRouter chat completions API.
 * All AI features (questions, job match, resume parsing, interview chat,
 * practice plan, daily briefing) go through this function.
 */
export async function runAI({ messages, model = DEFAULT_MODEL, temperature = 0.7, maxTokens }) {
  const completion = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      messages,
      temperature,
      ...(maxTokens ? { max_tokens: maxTokens } : {}),
    }),
  })

  if (!completion.ok) {
    const errText = await completion.text().catch(() => "")
    throw new Error(`AI API error (${completion.status}): ${errText.slice(0, 200)}`)
  }

  const data = await completion.json()
  const content = data?.choices?.[0]?.message?.content
  if (!content) throw new Error("No content returned from AI")

  return content
}

/**
 * Robustly extracts a JSON object from an AI response that may contain
 * markdown fences, prose, or trailing text.
 */
export function parseJsonContent(content) {
  let cleaned = String(content).trim()
  // Strip markdown code fences
  cleaned = cleaned.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim()

  // Full parse first
  try {
    return JSON.parse(cleaned)
  } catch {
    // fall through
  }

  // Otherwise find the first balanced { ... } block
  const start = cleaned.indexOf("{")
  if (start !== -1) {
    let depth = 0
    let inString = false
    let escape = false
    for (let i = start; i < cleaned.length; i++) {
      const c = cleaned[i]
      if (escape) {
        escape = false
        continue
      }
      if (c === "\\") {
        escape = true
        continue
      }
      if (c === '"') inString = !inString
      if (inString) continue
      if (c === "{") depth++
      else if (c === "}") {
        depth--
        if (depth === 0) {
          const slice = cleaned.slice(start, i + 1)
          try {
            return JSON.parse(slice)
          } catch {
            return null
          }
        }
      }
    }
  }
  return null
}

/** Convenience: run AI with a system + user message and parse JSON out of it. */
export async function runJsonAI({ system, user, model, temperature, maxTokens }) {
  const content = await runAI({
    messages: [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
    model,
    temperature,
    maxTokens,
  })
  return parseJsonContent(content)
}
