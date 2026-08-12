import { AlignmentType, BorderStyle, Document, Packer, Paragraph, TextRun } from "docx"
import { downloadBlob } from "./downloadBlob"
import { letterParagraphs } from "./letter"

const TEAL = "0D9488"
const SLATE = "334155"
const MUTED = "64748B"

const heading = (text) =>
  new Paragraph({
    spacing: { before: 240, after: 100 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: TEAL, space: 4 } },
    children: [new TextRun({ text: String(text || "").toUpperCase(), bold: true, size: 20, color: TEAL })],
  })

const para = (text, { size = 21, color = SLATE, bold = false, italic = false, spacing = { after: 120 } } = {}) =>
  new Paragraph({
    spacing,
    children: [new TextRun({ text: String(text ?? ""), size, color, bold, italics: italic })],
  })

const bullet = (text) =>
  new Paragraph({
    bullet: { level: 0 },
    spacing: { after: 60 },
    children: [new TextRun({ text: String(text ?? ""), size: 21, color: SLATE })],
  })

function buildCvChildren(cv) {
  const children = []

  // Header
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 60 },
      children: [new TextRun({ text: cv.name || "Your Name", bold: true, size: 36, color: TEAL })],
    })
  )
  if (cv.title) children.push(para(cv.title, { size: 24, color: SLATE, spacing: { after: 120 } }))
  if (cv.contact)
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 200 },
        children: [new TextRun({ text: cv.contact, size: 18, color: MUTED })],
      })
    )

  if (cv.summary) {
    children.push(heading("Professional Summary"))
    children.push(para(cv.summary))
  }

  if (cv.skills?.length) {
    children.push(heading("Skills"))
    children.push(para(cv.skills.join("  ·  ")))
  }

  if (cv.experience?.length) {
    children.push(heading("Experience"))
    for (const job of cv.experience) {
      const lineParts = [job.role, job.company].filter(Boolean)
      children.push(
        new Paragraph({
          spacing: { before: 140, after: 40 },
          children: [
            new TextRun({ text: lineParts.join(" — "), bold: true, size: 23, color: SLATE }),
            ...(job.period ? [new TextRun({ text: `   (${job.period})`, size: 19, color: MUTED, italics: true })] : []),
          ],
        })
      )
      for (const point of job.points || []) {
        if (point) children.push(bullet(point))
      }
    }
  }

  if (cv.education?.length) {
    children.push(heading("Education"))
    for (const edu of cv.education) {
      children.push(para(edu.school, { size: 23, bold: true, spacing: { before: 120, after: 40 } }))
      const line = [edu.degree, edu.period].filter(Boolean).join(" — ")
      if (line) children.push(para(line, { size: 20, color: MUTED }))
    }
  }

  if (cv.projects?.length) {
    children.push(heading("Projects"))
    for (const p of cv.projects) {
      children.push(para(p.name, { size: 23, bold: true, spacing: { before: 120, after: 40 } }))
      if (p.desc) children.push(para(p.desc))
    }
  }

  if (cv.certifications?.length) {
    children.push(heading("Certifications"))
    for (const c of cv.certifications) {
      const line = [c.name, c.issuer, c.year].filter(Boolean).join(" — ")
      if (line) children.push(bullet(line))
    }
  }

  return children
}

/** Build a DOCX resume/CV from the same payload shape as exportResumePdf. */
export async function exportResumeDocx(cv, filename) {
  const doc = new Document({
    styles: {
      default: {
        document: { run: { font: "Calibri", size: 21, color: SLATE } },
      },
    },
    sections: [{ properties: {}, children: buildCvChildren(cv) }],
  })
  const blob = await Packer.toBlob(doc)
  downloadBlob(blob, filename)
}

/** Build a standalone, application-ready cover letter DOCX. */
export async function exportCvDocx(cv, filename) {
  const children = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 60 },
      children: [new TextRun({ text: cv.name || "Your Name", bold: true, size: 32, color: TEAL })],
    }),
    ...(cv.title ? [para(cv.title, { size: 22, color: SLATE, spacing: { after: 80 } })] : []),
    ...(cv.contact
      ? [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 200 },
            children: [new TextRun({ text: cv.contact, size: 18, color: MUTED })],
          }),
        ]
      : []),
    heading("Cover Letter"),
    ...letterParagraphs(cv.coverLetter).map((p) => para(p, { size: 21, color: SLATE, spacing: { after: 160 } })),
  ]

  const doc = new Document({
    styles: {
      default: {
        document: { run: { font: "Calibri", size: 21, color: SLATE } },
      },
    },
    sections: [{ properties: {}, children }],
  })
  const blob = await Packer.toBlob(doc)
  downloadBlob(blob, filename)
}

/** Export interview questions as a study sheet DOCX. */
export async function exportStudySheetDocx({ jobTitle, company, questions }, filename) {
  const children = [
    new Paragraph({
      spacing: { after: 200 },
      children: [new TextRun({ text: `Interview Study Sheet — ${jobTitle || "Technical Role"}`, bold: true, size: 32, color: TEAL })],
    }),
    ...(company
      ? [para(`Company focus: ${company}`, { size: 20, color: MUTED, spacing: { after: 40 } })]
      : []),
    para(`Generated by Prepio · ${questions?.length || 0} questions`, { size: 18, color: MUTED, spacing: { after: 240 } }),
  ]

  ;(questions || []).forEach((q, i) => {
    children.push(
      para(`${i + 1}. ${q.question || ""}`, { size: 22, bold: true, spacing: { before: 160, after: 60 } })
    )
    const answer = q.sampleAnswer || q.explanation
    if (answer) children.push(para(String(answer).split("\n").join(" "), { size: 20, color: MUTED, spacing: { after: 120 } }))
  })

  const doc = new Document({
    styles: {
      default: {
        document: { run: { font: "Calibri", size: 21, color: SLATE } },
      },
    },
    sections: [{ properties: {}, children }],
  })
  const blob = await Packer.toBlob(doc)
  downloadBlob(blob, filename)
}
