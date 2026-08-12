const KEYS = {
  RESUME: "prepio_resume",
  RESUME_RAW: "prepio_resume_raw",
}

export const EMPTY_RESUME = {
  fullName: "",
  title: "",
  email: "",
  phone: "",
  location: "",
  website: "",
  linkedin: "",
  github: "",
  summary: "",
  skills: [],
  experience: [],
  education: [],
  projects: [],
  certifications: [],
}

export const getResume = () => {
  try {
    const data = JSON.parse(localStorage.getItem(KEYS.RESUME) || "null")
    return data ? normalizeResume(data) : null
  } catch {
    return null
  }
}

export const saveResume = (resume) => {
  localStorage.setItem(KEYS.RESUME, JSON.stringify(normalizeResume(resume)))
}

export const clearResume = () => {
  localStorage.removeItem(KEYS.RESUME)
  localStorage.removeItem(KEYS.RESUME_RAW)
}

export const getResumeRawText = () => localStorage.getItem(KEYS.RESUME_RAW) || ""

export const saveResumeRawText = (text) => {
  localStorage.setItem(KEYS.RESUME_RAW, text)
}

/** Convert a structured resume into a compact plain-text form for AI prompts. */
export const resumeToText = (resume, rawText = "") => {
  const r = normalizeResume(resume)
  const sections = []
  if (r.fullName || r.title) sections.push(`Name/Title: ${[r.fullName, r.title].filter(Boolean).join(" — ")}`)
  if (r.email || r.phone || r.location) sections.push(`Contact: ${[r.email, r.phone, r.location].filter(Boolean).join(" | ")}`)
  if (r.summary) sections.push(`Summary: ${r.summary}`)
  if (r.skills.length) sections.push(`Skills: ${r.skills.join(", ")}`)
  if (r.experience.length) {
    const exp = r.experience
      .map((e) => `${e.role || "Role"} at ${e.company || "Company"} (${[e.startDate, e.endDate].filter(Boolean).join(" - ")}): ${e.description || ""}`)
      .join("\n")
    sections.push(`Experience:\n${exp}`)
  }
  if (r.education.length) {
    const edu = r.education.map((e) => `${e.degree || "Degree"} — ${e.school || "School"} (${[e.startDate, e.endDate].filter(Boolean).join(" - ")})`).join("\n")
    sections.push(`Education:\n${edu}`)
  }
  if (r.projects.length) {
    const prj = r.projects.map((p) => `${p.name || "Project"}: ${p.description || ""}${p.tech ? ` [${p.tech}]` : ""}`).join("\n")
    sections.push(`Projects:\n${prj}`)
  }
  if (r.certifications.length) {
    sections.push(`Certifications: ${r.certifications.map((c) => [c.name, c.issuer, c.year].filter(Boolean).join(" — ")).join("; ")}`)
  }
  const structured = sections.join("\n\n")
  if (rawText && rawText.trim()) return structured + "\n\n=== ORIGINAL RESUME TEXT ===\n" + rawText.trim()
  return structured
}

export const hasResume = () => {
  const r = getResume()
  if (!r) return false
  return !!(r.fullName || r.title || r.summary || r.skills.length > 0 || r.experience.length > 0)
}

/** Merge + sanitize any partial resume payload into the full shape. */
export const normalizeResume = (resume) => {
  const base = {
    ...EMPTY_RESUME,
    ...(resume || {}),
    skills: Array.isArray(resume?.skills) ? resume.skills.map(String).filter(Boolean) : [],
    experience: Array.isArray(resume?.experience) ? resume.experience : [],
    education: Array.isArray(resume?.education) ? resume.education : [],
    projects: Array.isArray(resume?.projects) ? resume.projects : [],
    certifications: Array.isArray(resume?.certifications) ? resume.certifications : [],
  }
  for (const key of ["fullName", "title", "email", "phone", "location", "website", "linkedin", "github", "summary"]) {
    base[key] = typeof base[key] === "string" ? base[key] : ""
  }
  return base
}
