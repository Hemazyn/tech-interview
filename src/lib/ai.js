const DEFAULT_MODEL = process.env.AI_MODEL || "openai/gpt-4o-mini"

/* Zero-cost fallback models (OpenRouter `:free` endpoints, $0 pricing). Tried
   when the primary model is out of credits (HTTP 402) — and, when the primary
   model is itself free, they act as a rotating pool because free models share
   rate-limited upstream providers. Comma-separated, tried in order. Override
   with AI_FREE_MODEL in .env.local. */
const FREE_MODELS = (
  process.env.AI_FREE_MODEL ||
  "nvidia/nemotron-3-nano-30b-a3b:free,nvidia/nemotron-3-super-120b-a12b:free,google/gemma-4-31b-it:free"
)
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean)

const MAX_ATTEMPTS = 3
const REQUEST_TIMEOUT_MS = 50_000

/** True for failures worth retrying: connect/network errors, HTTP 5xx, or
    rate limits (429 — common on free models). */
function isRetryableError(error) {
  if (!error) return false
  const cause = error?.cause?.code || error?.cause?.name || ""
  const msg = `${error.message || ""} ${error.name || ""} ${cause}`.toLowerCase()
  return (
    // AbortError is only raised by our own 50s timeout → NOT worth retrying.
    /fetch failed|timeout|enotfound|econnreset|econnrefused|und_err|socket|network/i.test(msg) ||
    /AI API error \((5\d\d|429)\)/.test(msg)
  )
}

/** True when the OpenRouter account has run out of credits (HTTP 402). */
function isInsufficientCredits(error) {
  if (!error) return false
  const msg = `${error.message || ""} ${error.status || ""}`.toLowerCase()
  return error.status === 402 || /insufficient credits|requires more credits|payment required|402/i.test(msg)
}

/**
 * Single wrapper around the OpenRouter chat completions API.
 * All AI features (questions, job match, resume parsing, interview chat,
 * practice plan, daily briefing) go through this function.
 *
 * Transient network failures are retried with backoff, and when the account
 * runs out of credits the request is retried on the free model chain so
 * users aren't blocked by a $0 balance.
 */
export async function runAI({
  messages,
  model = DEFAULT_MODEL,
  temperature = 0.7,
  maxTokens,
  timeoutMs = REQUEST_TIMEOUT_MS,
  // Optional HARD budget for the WHOLE call — across every model in the chain
  // and every retry. Without it, a slow reasoning model (or a chain of
  // rate-limited free models) can keep the user waiting for minutes. Callers
  // like resume parsing pass a strict deadline so the spinner can never spin
  // past it.
  deadlineMs,
}) {
  const chain = [model]
  // Free models share rate-limited upstream pools — when the primary model is
  // itself free, expose the whole free chain so a 429 (or a truncated
  // reasoning response) rotates to the next available provider.
  if (/:free$/i.test(model)) {
    for (const fm of FREE_MODELS) if (!chain.includes(fm)) chain.push(fm)
  }
  let lastError
  const deadline = deadlineMs ? Date.now() + deadlineMs : null
  const timeLeft = () => (deadline ? Math.max(0, deadline - Date.now()) : Infinity)
  const deadlineHit = () => new Error("The AI took too long to respond — please try again.")

  for (let m = 0; m < chain.length; m++) {
    const currentModel = chain[m]
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      if (timeLeft() <= 0) throw deadlineHit()
      try {
        const controller = new AbortController()
        // Per-attempt timeout = min(caller timeout, remaining deadline) so the
        // overall budget is never exceeded even when the chain rotates.
        const attemptTimeout = Math.min(timeoutMs, timeLeft())
        const timer = setTimeout(() => controller.abort(), attemptTimeout)
        let completion
        try {
          completion = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              model: currentModel,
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
          const err = new Error(`AI API error (${completion.status}): ${errText.slice(0, 200)}`)
          err.status = completion.status
          throw err
        }

        const data = await completion.json()
        const content = data?.choices?.[0]?.message?.content
        if (!content) throw new Error("No content returned from AI")

        return content
      } catch (error) {
        lastError = error

        // Deadline expired while this request was in flight (our abort fired)
        // → surface the friendly message instead of a raw AbortError.
        if (deadline && Date.now() >= deadline) throw deadlineHit()

        // Paid model is out of credits → retry on the free chain.
        if (isInsufficientCredits(error) && m === 0 && FREE_MODELS.length) {
          for (const fm of FREE_MODELS) if (!chain.includes(fm)) chain.push(fm)
          break // move to the first free model
        }

        const moreModels = m < chain.length - 1
        // Rate-limited free models (429) are handled as retryable below with
        // backoff — shared pools are often only transiently busy, so retrying
        // the fast model beats rotating straight to a slow reasoning fallback.

        const retryable = isRetryableError(error)
        if (attempt === MAX_ATTEMPTS || !retryable) {
          if (moreModels) break // give up on this model, try the next
          if (retryable) {
            throw new Error(
              error.status === 429
                ? "The AI service is busy right now (rate limit) — please try again in a minute."
                : "The AI service is unreachable right now — please check your connection and try again."
            )
          }
          throw error
        }
        // Backoff capped by the remaining deadline so we never sleep past it.
        await new Promise((resolve) => setTimeout(resolve, Math.min(600 * attempt, timeLeft())))
      }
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
export async function runJsonAI({ system, user, model, temperature, maxTokens, timeoutMs, deadlineMs }) {
  const content = await runAI({
    messages: [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
    model,
    temperature,
    maxTokens,
    timeoutMs,
    deadlineMs,
  })
  return parseJsonContent(content)
}
