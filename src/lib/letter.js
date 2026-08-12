/**
 * Split an AI-generated letter into paragraphs. Models usually separate
 * paragraphs with single newlines, sometimes double, sometimes none at all,
 * so we fall back through progressively looser strategies.
 */
export function letterParagraphs(text) {
  const raw = String(text || "").trim()
  if (!raw) return []
  let parts = raw
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
  if (parts.length <= 1) {
    parts = raw
      .split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean)
  }
  if (parts.length <= 1 && raw.length > 240) {
    parts = raw
      .split(/(?<=[.!?])\s+(?=[A-Z"'(])/)
      .map((p) => p.trim())
      .filter(Boolean)
  }
  return parts
}
