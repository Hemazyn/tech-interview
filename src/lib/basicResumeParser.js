/**
 * Zero-dependency fallback resume parser.
 * Used when the AI endpoint is unreachable (e.g. flaky mobile networks) so
 * users are never fully blocked — they get a rough structure to refine in
 * the editor instead of an error page.
 */

const SKILL_KEYWORDS = [
  "javascript", "typescript", "react", "next.js", "node.js", "node", "python", "java", "golang", "go",
  "c++", "c#", "ruby", "php", "sql", "postgresql", "mysql", "mongodb", "redis", "graphql", "rest",
  "html", "css", "tailwind", "sass", "redux", "docker", "kubernetes", "aws", "azure", "gcp",
  "git", "ci/cd", "jest", "testing", "cypress", "webpack", "vite", "system design", "algorithms",
  "data structures", "machine learning", "tensorflow", "pytorch", "django", "flask", "express",
  "spring", "flutter", "swift", "kotlin", "android", "ios", "figma", "agile", "scrum", "microservices",
  "linux", "bash", "terraform", "nginx", "kafka", "rabbitmq", "elasticsearch",
]

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

export function basicParseResume(rawText) {
  const text = String(rawText || "").replace(/\r/g, "").trim()
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean)
  const full = text
  const lower = full.toLowerCase()

  const email = full.match(/[\w.+-]+@[\w-]+\.[\w.-]+/)?.[0] || ""
  const phone = full.match(/(?:\+?\d[\d\s().-]{7,}\d)/)?.[0]?.trim() || ""
  const stripUrl = (u) => u.replace(/[),.;]+$/, "")
  const linkedin = full.match(/https?:\/\/(?:www\.)?linkedin\.com\/[^\s]+/i)?.[0]?.replace(/[),.;]+$/, "") || ""
  const github = full.match(/https?:\/\/(?:www\.)?github\.com\/[^\s]+/i)?.[0]?.replace(/[),.;]+$/, "") || ""
  const websiteMatch = full.match(/https?:\/\/(?!.*(?:linkedin|github))[^\s]+/i)
  const website = websiteMatch ? stripUrl(websiteMatch[0]) : ""

  // Title: first short line that looks like a role.
  const titleLine =
    lines
      .slice(1)
      .find((l) => l.length < 80 && /(engineer|developer|designer|scientist|analyst|manager|architect|consultant|intern|lead|head|director|specialist)/i.test(l)) || ""

  // Name: first line, as long as it isn't contact/heading noise.
  const fullName = lines[0] && !/^[\d@#()[\]_]/.test(lines[0]) && lines[0].length < 60 ? lines[0] : ""

  const skills = SKILL_KEYWORDS.filter((s) => {
    if (/[^a-z0-9 ]/.test(s)) return lower.includes(s) // "c++", "next.js", "ci/cd"…
    return new RegExp(`\\b${escapeRegex(s)}\\b`, "i").test(lower)
  }).slice(0, 20)

  return {
    fullName,
    title: titleLine,
    email,
    phone,
    location: "",
    website,
    linkedin,
    github,
    summary: "",
    skills,
    experience: [],
    education: [],
    projects: [],
    certifications: [],
  }
}
