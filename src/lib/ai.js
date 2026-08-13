const DEFAULT_MODEL = process.env.AI_MODEL || "openai/gpt-4o-mini"

const MAX_ATTEMPTS = 3
const REQUEST_TIMEOUT_MS = 50_000

/** True for failures worth retrying: connect/network errors and HTTP 5xx. */
function isRetryableError(error) {
  if (!error) return false
  const cause = error?.cause?.code || error?.cause?.name || ""
  const msg = `${error.message || ""} ${error.name || ""} ${cause}`.toLowerCase()
  return (
    // AbortError is only raised by our own 50s timeout → NOT worth retrying.
    /fetch failed|timeout|enotfound|econnreset|econnrefused|und_err|socket|network/i.test(msg) ||
    /AI API error \(5\d\d\)/.test(msg)
  )
}

/**
 * Single wrapper around the OpenRouter chat completions API.
 * All AI features (questions, job match, resume parsing, interview chat,
 * practice plan, daily briefing) go through this function.
 *
 * Transient network failures (e.g. flaky mobile connections that time out
 * while connecting) are retried with backoff so they don't surface as
 * opaque "fetch failed" errors.
 */
export async function runAI({ messages, model = DEFAULT_MODEL, temperature = 0.7, maxTokens }) {
  let lastError

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
      let completion
      try {
        completion = await fetch("https://openrouter.ai/api/v1/chat/completions", {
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
          signal: controller.signal,
        })
      } finally {
        clearTimeout(timer)
      }

      if (!completion.ok) {
        const errText = await completion.text().catch(() => "")
        throw new Error(`AI API error (${completion.status}): ${errText.slice(0, 200)}`)
      }

      const data = await completion.json()
      const content = data?.choices?.[0]?.message?.content
      if (!content) throw new Error("No content returned from AI")

      return content
    } catch (error) {
      lastError = error
      const retryable = isRetryableError(error)
      if (attempt === MAX_ATTEMPTS) {
        // Exhausted retries on a network-level failure — explain instead of
        // dumping the raw engine error.
        throw retryable
          ? new Error("The AI service is unreachable right now — please check your connection and try again.")
          : error
      }
      if (!retryable) throw error
      await new Promise((resolve) => setTimeout(resolve, 600 * attempt))
    }
  }

  throw lastError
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
