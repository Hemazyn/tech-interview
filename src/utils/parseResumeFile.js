/**
 * Client-side resume file parsing.
 * - PDF  → pdfjs-dist (worker resolved at runtime, lazy-loaded on demand)
 * - DOCX → mammoth (extracts raw text)
 * - TXT  → plain text
 *
 * Both parsers are dynamic imports so the heavy libraries never enter the
 * initial bundle — they only load when a user actually uploads a file.
 */

export async function parseResumeFile(file) {
  const name = (file?.name || "").toLowerCase()

  if (name.endsWith(".pdf")) return parsePdf(file)
  if (name.endsWith(".docx") || name.endsWith(".doc")) return parseDocx(file)
  if (name.endsWith(".txt") || name.endsWith(".md")) return file.text()
  throw new Error("Unsupported file type. Please upload a PDF, DOCX, or TXT file.")
}

async function parsePdf(file) {
  const pdfjs = await import("pdfjs-dist")
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString()

  const buffer = await file.arrayBuffer()
  const doc = await pdfjs.getDocument({ data: buffer }).promise

  let text = ""
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i)
    const content = await page.getTextContent()
    // Group items by line (approx) for a readable paragraph flow
    let lastY = null
    let line = ""
    for (const item of content.items) {
      if (!item.str) continue
      if (lastY !== null && Math.abs(item.transform[5] - lastY) > 2) {
        text += line.trimEnd() + "\n"
        line = ""
      }
      line += item.str + " "
      lastY = item.transform[5]
    }
    text += line.trimEnd() + "\n"
  }

  return text.trim()
}

async function parseDocx(file) {
  const mammoth = await import("mammoth")
  const arrayBuffer = await file.arrayBuffer()
  const result = await mammoth.extractRawText({ arrayBuffer })
  return (result.value || "").trim()
}
