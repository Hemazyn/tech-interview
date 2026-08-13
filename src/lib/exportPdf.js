import { jsPDF } from "jspdf"
import { letterParagraphs } from "./letter"
import { downloadBlob } from "./downloadBlob"

const TEAL = [13, 148, 136]
const SLATE = [51, 65, 85]
const MUTED = [100, 116, 139]

/** Shared A4 CV renderer. `cv` shape matches the resume payload. */
function renderCvBody(doc, cv) {
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const margin = 48
  const maxWidth = pageWidth - margin * 2
  let y = margin

  const ensureSpace = (needed) => {
    if (y + needed > pageHeight - margin) {
      doc.addPage()
      y = margin
    }
  }

  /* ── Header ── */
  doc.setFont("helvetica", "bold")
  doc.setFontSize(24)
  doc.setTextColor(...TEAL)
  doc.text(cv.name || "Your Name", margin, y)
  y += 20

  if (cv.title) {
    doc.setFont("helvetica", "normal")
    doc.setFontSize(12.5)
    doc.setTextColor(...SLATE)
    doc.text(cv.title, margin, y)
    y += 16
  }

  if (cv.contact) {
    doc.setFontSize(9)
    doc.setTextColor(...MUTED)
    const contactLines = doc.splitTextToSize(cv.contact, maxWidth)
    doc.text(contactLines, margin, y)
    y += contactLines.length * 12 + 6
  }

  y += 10

  const sectionTitle = (text) => {
    ensureSpace(34)
    doc.setFont("helvetica", "bold")
    doc.setFontSize(11)
    doc.setTextColor(...TEAL)
    doc.text(text.toUpperCase(), margin, y)
    y += 5
    doc.setDrawColor(...TEAL)
    doc.setLineWidth(0.8)
    doc.line(margin, y, pageWidth - margin, y)
    y += 16
  }

  const paragraph = (text, size = 9.5, color = SLATE) => {
    doc.setFont("helvetica", "normal")
    doc.setFontSize(size)
    doc.setTextColor(...color)
    const lines = doc.splitTextToSize(text || "", maxWidth)
    doc.text(lines, margin, y)
    y += lines.length * (size + 3.5) + 6
  }

  const bullet = (text) => {
    doc.setFont("helvetica", "normal")
    doc.setFontSize(9.5)
    doc.setTextColor(...SLATE)
    const lines = doc.splitTextToSize(text || "", maxWidth - 14)
    lines.forEach((line, i) => {
      ensureSpace(14)
      if (i === 0) doc.text("•", margin + 3, y)
      doc.text(line, margin + 14, y)
      y += 13
    })
    y += 4
  }

  /* ── Summary ── */
  if (cv.summary) {
    sectionTitle("Professional Summary")
    paragraph(cv.summary)
  }

  /* ── Skills ── */
  if (cv.skills?.length) {
    sectionTitle("Skills")
    paragraph(cv.skills.join("  ·  "), 9.5)
  }

  /* ── Experience ── */
  if (cv.experience?.length) {
    sectionTitle("Experience")
    for (const job of cv.experience) {
      ensureSpace(34)
      doc.setFont("helvetica", "bold")
      doc.setFontSize(10.5)
      doc.setTextColor(...SLATE)
      doc.text(job.role || "", margin, y)
      const companyWidth = doc.getTextWidth(job.company || "")
      if (job.company) doc.text(job.company || "", pageWidth - margin - companyWidth, y)
      y += 13
      if (job.period) {
        doc.setFont("helvetica", "italic")
        doc.setFontSize(9)
        doc.setTextColor(...MUTED)
        doc.text(job.period, margin, y)
        y += 12
      }
      for (const point of job.points || []) {
        if (point) bullet(point)
      }
      y += 6
    }
  }

  /* ── Education ── */
  if (cv.education?.length) {
    sectionTitle("Education")
    for (const edu of cv.education) {
      ensureSpace(26)
      doc.setFont("helvetica", "bold")
      doc.setFontSize(10.5)
      doc.setTextColor(...SLATE)
      doc.text(edu.school || "", margin, y)
      y += 13
      doc.setFont("helvetica", "normal")
      doc.setFontSize(9.5)
      const degreeLine = [edu.degree, edu.period].filter(Boolean).join(" — ")
      if (degreeLine) doc.text(degreeLine, margin, y)
      y += 16
    }
  }

  /* ── Projects ── */
  if (cv.projects?.length) {
    sectionTitle("Projects")
    for (const p of cv.projects) {
      ensureSpace(26)
      doc.setFont("helvetica", "bold")
      doc.setFontSize(10.5)
      doc.setTextColor(...SLATE)
      doc.text(p.name || "", margin, y)
      y += 13
      if (p.desc) paragraph(p.desc, 9.5)
    }
  }

  /* ── Certifications ── */
  if (cv.certifications?.length) {
    sectionTitle("Certifications")
    for (const c of cv.certifications) {
      const line = [c.name, c.issuer, c.year].filter(Boolean).join(" — ")
      bullet(line)
    }
  }
}

/** Render a CV object to a clean, printable A4 PDF (tailored resume). */
export async function exportResumePdf(cv, filename) {
  const doc = new jsPDF({ unit: "pt", format: "a4" })
  renderCvBody(doc, cv)
  await downloadBlob(doc.output("blob"), filename)
}

/** Render a standalone, application-ready cover letter PDF. */
export async function exportCvPdf(cv, filename) {
  const doc = new jsPDF({ unit: "pt", format: "a4" })
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const margin = 56
  const maxWidth = pageWidth - margin * 2
  let y = margin

  // Letterhead
  doc.setFont("helvetica", "bold")
  doc.setFontSize(20)
  doc.setTextColor(...TEAL)
  doc.text(cv.name || "Your Name", margin, y)
  y += 18
  if (cv.contact) {
    doc.setFont("helvetica", "normal")
    doc.setFontSize(9)
    doc.setTextColor(...MUTED)
    const contactLines = doc.splitTextToSize(cv.contact, maxWidth)
    doc.text(contactLines, margin, y)
    y += contactLines.length * 12 + 8
  }
  doc.setDrawColor(...TEAL)
  doc.setLineWidth(0.8)
  doc.line(margin, y, pageWidth - margin, y)
  y += 26

  // Letter body — one paragraph per block, with page-break handling
  letterParagraphs(cv.coverLetter).forEach((p) => {
    doc.setFont("helvetica", "normal")
    doc.setFontSize(10.5)
    doc.setTextColor(...SLATE)
    const lines = doc.splitTextToSize(p, maxWidth)
    const block = lines.length * 14 + 14
    if (y + block > pageHeight - margin) {
      doc.addPage()
      y = margin
    }
    doc.text(lines, margin, y)
    y += block
  })

  await downloadBlob(doc.output("blob"), filename)
}

/** Export a list of interview questions as a study sheet PDF. */
export async function exportStudySheetPdf({ jobTitle, company, questions }, filename) {
  const doc = new jsPDF({ unit: "pt", format: "a4" })
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const margin = 48
  const maxWidth = pageWidth - margin * 2
  let y = margin

  const ensureSpace = (needed) => {
    if (y + needed > pageHeight - margin) {
      doc.addPage()
      y = margin
    }
  }

  doc.setFont("helvetica", "bold")
  doc.setFontSize(20)
  doc.setTextColor(...TEAL)
  doc.text(`Interview Study Sheet — ${jobTitle || "Technical Role"}`, margin, y)
  y += 16
  if (company) {
    doc.setFontSize(11)
    doc.setTextColor(...MUTED)
    doc.text(`Company focus: ${company}`, margin, y)
    y += 14
  }
  doc.setFontSize(9)
  doc.setTextColor(...MUTED)
  doc.text(`Generated by Prepio · ${questions?.length || 0} questions`, margin, y)
  y += 20

  ;(questions || []).forEach((q, i) => {
    ensureSpace(60)
    doc.setFont("helvetica", "bold")
    doc.setFontSize(10.5)
    doc.setTextColor(...SLATE)
    const qText = `${i + 1}. ${q.question || ""}`
    const qLines = doc.splitTextToSize(qText, maxWidth)
    doc.text(qLines, margin, y)
    y += qLines.length * 14 + 6

    if (q.sampleAnswer || q.explanation) {
      doc.setFont("helvetica", "normal")
      doc.setFontSize(9)
      doc.setTextColor(...MUTED)
      const answer = (q.sampleAnswer || q.explanation).split("\n").join(" ")
      const aLines = doc.splitTextToSize(answer, maxWidth)
      doc.text(aLines, margin, y)
      y += aLines.length * 12 + 10
    }
  })

  await downloadBlob(doc.output("blob"), filename)
}
