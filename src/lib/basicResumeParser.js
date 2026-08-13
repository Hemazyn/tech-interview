/**
 * Zero-dependency fallback resume parser.
 * Used when the AI endpoint is unreachable (e.g. flaky mobile networks, or
 * an exhausted API credit balance) so users are never fully blocked — they
 * get a best-effort structure to refine in the editor instead of an error.
 *
 * Handles the standard resume layout: a header block (name / title / contact
 * info), followed by sections for summary, skills, experience, education,
 * projects and certifications — detected by their conventional headings.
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

const ROLE_RE = /(engineer|developer|designer|scientist|analyst|manager|architect|consultant|intern|lead|head|director|specialist|coordinator|administrator|associate|officer|strategist|researcher|writer|editor|operator|technician|accountant|attorney|nurse|teacher|instructor|professor|trainee|freelancer|founder|co-founder|ceo|cto|vp|vice president|programmer|devops|qa|tester|supervisor|executive|chairman|principal)/i

/* Degree abbreviations must NOT match inside ordinary words ("Ma" in
   "Mathematics", "md" in "Command") — boundary classes handle that. */
const DEG_ABBR =
  "B\\.?S\\.?C?\\.?|B\\.?A\\.?|B\\.?ENG\\.?|B\\.?TECH|M\\.?S\\.?|M\\.?A\\.?|M\\.?BA\\.?|M\\.?SC|M\\.?ENG\\.?|M\\.?TECH|PH\\.?D|M\\.?PHIL|LL\\.?B|J\\.?D|M\\.?D|B\\.?ED|M\\.?ED|HND|OND|PGD"
const DEGREE_RE = new RegExp(
  `(?:^|[^A-Za-z])((${DEG_ABBR}))(?=[^A-Za-z]|$)|\\b((?:bachelor(?:'s)?|master(?:'s)?|doctor(?:ate)?|associate(?:\\s+degree)?|diploma))\\b`,
  "i"
)

const MONTH_RE = "(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)"
const YEAR_RE = "(?:19|20)\\d{2}"
const DATE_TOKEN = `${MONTH_RE}\\.?\\s*${YEAR_RE}|${YEAR_RE}|present|current|now|today`
const DATE_RANGE_RE = new RegExp(`(${DATE_TOKEN})\\s*(?:[–—-]|to|through|\\/)\\s*(${DATE_TOKEN})`, "i")
const SINGLE_DATE_RE = new RegExp(`\\b(${MONTH_RE}\\.?\\s*${YEAR_RE}|${YEAR_RE})\\b`, "i")

const SECTION_HEADER_RE =
  /^(?:professional|work|relevant|technical|core|computer|additional)?\s*(?:experience|employment|education|projects?|certifications?|licenses?|skills?|summary|profile|objective|publications?|awards?|honors?|interests?|languages?|volunteer(?:ing)?|leadership|accomplishments?|achievements?|training|courses?|references?|extracurriculars?|memberships?|competenc(?:ies)?|highlights?)\s*(?:&|and)?\s*(?:training|education|certifications?|licenses?|development|awards?|honors?|achievements?)?\s*:?\s*$/i

const LOCATION_HINT =
  /united states|u\.?s\.?a|usa|uk|united kingdom|canada|nigeria|ghana|kenya|south africa|germany|france|spain|italy|netherlands|australia|india|brazil|mexico|england|remote|new york|san francisco|los angeles|seattle|austin|toronto|london|berlin|lagos|accra|nairobi|paris|dubai|singapore|amsterdam|washington|chicago|boston|denver|atlanta|miami|phoenix|portland|dallas|houston|philadelphia|brooklyn|manhattan|san jose|san diego|dc|virginia|maryland|new jersey|sydney|melbourne|zurich|munich|amsterdam|stockholm|oslo|helsinki|warsaw|prague|dublin|madrid|barcelona|milan|rome/i

/* Resume annotations that aren't real content — "Stack: Next.js 14, …",
   "Relevant Coursework: …", "Current Focus: …" — skipped inside sections. */
const ANNOTATION_RE =
  /^(?:relevant coursework|current focus|stack|location|status|availability|top skills|core competencies|key skills|technical skills|strengths|weaknesses|interests|hobbies|technologies|tools)\s*:/i

/* Map a heading line to a canonical section key. */
function sectionKey(header) {
  const h = header.toLowerCase().replace(/[&,:]/g, "")
  if (/experience|employment|work/.test(h)) return "experience"
  if (/education|training/.test(h)) return "education"
  if (/project/.test(h)) return "projects"
  if (/certif|licens/.test(h)) return "certifications"
  if (/skill|competenc|qualification/.test(h)) return "skills"
  if (/summar|profile|objective/.test(h)) return "summary"
  if (/award|honor/.test(h)) return "awards"
  if (/language/.test(h)) return "languages"
  if (/interest/.test(h)) return "interests"
  if (/publication/.test(h)) return "publications"
  if (/volunteer/.test(h)) return "volunteer"
  if (/reference/.test(h)) return "references"
  if (/course/.test(h)) return "courses"
  return "other"
}

/* Split the document into a header block + section buckets. */
function splitSections(lines) {
  const sections = {}
  const headerLines = []
  let current = "header"
  for (const line of lines) {
    if (line.length <= 60 && SECTION_HEADER_RE.test(line)) {
      const key = sectionKey(line)
      if (!sections[key]) sections[key] = []
      current = key
      continue
    }
    if (current === "header") headerLines.push(line)
    else sections[current].push(line)
  }
  return { sections, headerLines }
}

function parseHeader(headerLines) {
  const lines = headerLines.filter(Boolean)
  const isContact = (l) =>
    /@|linkedin|github|https?:|^\+?\d[\d\s().-]{6,}\d$/.test(l) || /^[>#()[\]_*]/.test(l)

  let fullName = ""
  let title = ""
  let nameIdx = -1

  for (let i = 0; i < lines.length; i++) {
    const l = lines[i]
    if (isContact(l) || l.length >= 60 || /^[a-z]/.test(l) || /^[\d@#]/.test(l)) continue
    fullName = l
    nameIdx = i
    break
  }

  // "Jane Doe — Software Engineer" on a single line.
  if (fullName) {
    const split = fullName.split(/\s+[|–—-]\s+/)
    if (split.length === 2 && ROLE_RE.test(split[1])) {
      fullName = split[0].trim()
      title = split[1].trim()
    }
  }

  if (!title) {
    for (let i = nameIdx + 1; i < lines.length; i++) {
      const l = lines[i]
      if (isContact(l) || l.length >= 80 || /^[•\-*]/.test(l)) continue
      if (ROLE_RE.test(l)) {
        title = l
        break
      }
    }
  }

  let location = ""
  for (const l of lines) {
    if (isContact(l) || ROLE_RE.test(l)) continue
    const parts = l.split(",").map((p) => p.trim())
    if (parts.length !== 2) continue
    if (LOCATION_HINT.test(l) || /^[A-Z]{2}$/.test(parts[1])) {
      location = l
      break
    }
  }

  return { fullName, title, location }
}

function extractSummary(sections, headerLines) {
  if (sections.summary?.length) {
    return sections.summary
      .map((l) => l.replace(/^[•\-*–—▪·]\s*/, "").trim())
      .filter(Boolean)
      .slice(0, 6)
      .join(" ")
      .trim()
  }
  // Fall back to prose lines in the header block (paragraph-style text that
  // isn't contact info). Short role-keyword lines without sentence punctuation
  // are the title, not a summary.
  const prose = headerLines.filter((l) => {
    if (l.length <= 30) return false
    if (/@|linkedin|github|https?:/.test(l) || /^[•\-*]/.test(l)) return false
    if (ROLE_RE.test(l) && l.length < 60 && !/[.;:]$/.test(l)) return false
    return true
  })
  return prose.slice(0, 4).join(" ").trim()
}

function extractSkills(sections, lower) {
  const found = []
  const has = (s) => found.some((f) => f.toLowerCase() === s.toLowerCase())
  const add = (s) => {
    let t = String(s).trim().replace(/[,;]+$/, "")
    // "Languages : TypeScript" / "DevOps & Tools : Git" → drop the category
    // prefix and keep the actual skill after the last colon.
    if (t.includes(":")) t = t.split(":").pop().trim()
    // Drop bare category labels that survived splitting.
    if (/^(languages|frameworks?|libraries|testing|styling|ui|devops|tools|core|competencies|key|skills|cloud|apis|databases?|others?|additional|architecture|performance)$/i.test(t)) return
    if (!t || t.length > 30 || /[•\-*]/.test(t)) return
    if (!has(t)) found.push(t)
  }
  // Explicit skills section: split on commas, pipes, semicolons, bullets.
  for (const line of sections.skills || []) {
    line
      .split(/[,|;•·]+/)
      .map((t) => t.replace(/^[-*–—]\s*/, "").trim())
      .forEach(add)
  }
  // Keyword scan across the whole document (catches skills listed elsewhere).
  // Skip keywords already covered by a longer skill from the skills section
  // (e.g. "javascript" inside "JavaScript (ES6+)") to avoid duplicates.
  for (const kw of SKILL_KEYWORDS) {
    const rx = /[^a-z0-9 ]/.test(kw) ? new RegExp(escapeRegex(kw), "i") : new RegExp(`\\b${escapeRegex(kw)}\\b`, "i")
    if (rx.test(lower) && !found.some((f) => f.toLowerCase().includes(kw))) add(kw)
  }
  return found.slice(0, 30)
}

function parseEntryHeader(line) {
  const entry = { role: "", company: "", startDate: "", endDate: "", description: "" }
  const m = line.match(DATE_RANGE_RE)
  let text = line
  if (m) {
    entry.startDate = m[1]
    entry.endDate = m[2]
    text = line.replace(m[0], "").replace(/[|,–—-]\s*$/, "").trim()
  }

  const parts = text.split(/\s+[|–—-]\s+/)
  if (parts.length >= 2) {
    if (ROLE_RE.test(parts[0])) {
      entry.role = parts[0]
      entry.company = parts.slice(1).join(" ")
    } else if (ROLE_RE.test(parts[1])) {
      entry.company = parts[0]
      entry.role = parts[1]
    } else {
      entry.role = parts[0]
      entry.company = parts.slice(1).join(" ")
    }
  } else {
    const at = text.match(/^(.*?)\s+(?:at|@)\s+(.*)$/i)
    if (at) {
      entry.role = at[1].trim()
      entry.company = at[2].trim()
    } else {
      const comma = text.split(/,\s+/)
      if (comma.length === 2) {
        const [a, b] = comma
        if (ROLE_RE.test(b) && !ROLE_RE.test(a)) {
          entry.company = a
          entry.role = b
        } else {
          entry.role = a
          entry.company = b
        }
      } else {
        entry.role = text
      }
    }
  }
  return entry
}

/* Decide whether a plain (non-bullet) line starts a NEW experience entry
   rather than continuing the current one. Achievements on resumes are often
   written as plain paragraphs with no bullet markers, so long lines and
   lines without role signals must NOT become new entries. */
function looksLikeEntryHeader(line) {
  if (DATE_RANGE_RE.test(line)) return true
  // Long prose is almost always an achievement paragraph, even if it happens
  // to contain " at " and a role word ("…used by 50 engineers at Acme…").
  if (line.length > 80) return false
  const hasSep = /[|]|\s+[–—-]\s+|\s+at\s+|\s+@\s+/i.test(line)
  if (hasSep && ROLE_RE.test(line)) return true
  if (ROLE_RE.test(line) && line.length < 60 && !/[.;]$/.test(line)) return true
  return false
}

function parseExperience(lines) {
  const entries = []
  let current = null
  for (const raw of lines) {
    const isBullet = /^[•\-*–—▪·]\s*/.test(raw)
    const line = raw.replace(/^[•\-*–—▪·]\s*/, "").trim()
    if (!line) continue

    if (isBullet) {
      if (current) current.description += (current.description ? "\n" : "") + line
      continue
    }

    // Annotations like "Stack: Next.js 14, …" — not real experience.
    if (ANNOTATION_RE.test(line)) continue

    // A line that is ONLY a date range → attach to the current entry.
    const range = line.match(DATE_RANGE_RE)
    if (range && !line.replace(range[0], "").trim()) {
      if (current) {
        current.startDate = range[1]
        current.endDate = range[2]
      }
      continue
    }
    const single = line.match(SINGLE_DATE_RE)
    if (single && !line.replace(single[0], "").trim() && current) {
      if (!current.startDate) current.startDate = single[0]
      else current.endDate = single[0]
      continue
    }

    // Company on its own line, right after a header with no company yet.
    if (current && !current.company && line.length < 45 && !DATE_RANGE_RE.test(line) && !/[.;]$/.test(line) && !ROLE_RE.test(line)) {
      current.company = line
      continue
    }

    if (current && !looksLikeEntryHeader(line)) {
      // Plain-paragraph achievement → description of the current entry.
      current.description += (current.description ? "\n" : "") + line
      continue
    }

    current = parseEntryHeader(line)
    entries.push(current)
  }
  return entries
}

function parseEducation(lines) {
  const entries = []
  for (const raw of lines) {
    const line = raw.replace(/^[•\-*–—▪·]\s*/, "").trim()
    if (!line) continue
    if (ANNOTATION_RE.test(line)) continue

    const range = line.match(DATE_RANGE_RE)
    const single = line.match(SINGLE_DATE_RE)
    let text = line
    let startDate = ""
    let endDate = ""
    // Date-only line → attach to the previous entry (dates usually follow
    // the school/degree line on their own row).
    if (range && !text.replace(range[0], "").trim()) {
      const last = entries[entries.length - 1]
      if (last) {
        last.startDate = range[1]
        last.endDate = range[2]
      }
      continue
    }
    if (single && !text.replace(single[0], "").trim()) {
      const last = entries[entries.length - 1]
      if (last && !last.startDate) last.startDate = single[0]
      continue
    }

    // Continuation line (GPA, coursework…) with no degree/school hints.
    if (!DEGREE_RE.test(text) && !/university|college|institute|school|academy/i.test(text)) continue

    // Multi-line entries: "B.Sc Computer Science" then "University of Lagos"
    // on its own row must merge into ONE entry, not create duplicates.
    const last = entries[entries.length - 1]
    const hasDegree = DEGREE_RE.test(text)
    const hasSchoolWord = /university|college|institute|school|academy/i.test(text)
    if (last && hasSchoolWord && !hasDegree && !last.school) {
      last.school = text
      continue
    }
    if (last && hasDegree && !hasSchoolWord && !last.degree && last.school) {
      last.degree = text
      const dm = text.match(DEGREE_RE)
      if (dm && text.length > dm[0].length) last.field = text.slice(dm[0].length).trim()
      continue
    }

    let degree = ""
    let field = ""
    let school = ""
    const parts = text.split(/\s+[|–—-]\s+/)
    if (parts.length >= 2) {
      if (DEGREE_RE.test(parts[0])) {
        degree = parts[0]
        school = parts.slice(1).join(" ")
      } else if (DEGREE_RE.test(parts[1])) {
        degree = parts[1]
        school = parts[0]
      } else if (/university|college|institute|school|academy/i.test(parts[1])) {
        school = parts[1]
        degree = parts[0]
      } else {
        degree = parts[0]
        school = parts[1]
      }
    } else {
      const lastComma = text.lastIndexOf(",")
      if (lastComma > 0) {
        const a = text.slice(0, lastComma).trim()
        const b = text.slice(lastComma + 1).trim()
        if (DEGREE_RE.test(a)) {
          degree = a
          school = b
        } else if (DEGREE_RE.test(b)) {
          degree = b
          school = a
        } else if (/university|college|institute|school/i.test(b)) {
          school = b
          degree = a
        } else {
          degree = a
          school = b
        }
      } else if (DEGREE_RE.test(text)) {
        degree = text
      } else {
        school = text
      }
    }

    // Field = the part of the degree string after the degree keyword,
    // e.g. "Computer Science" out of "B.Sc Computer Science".
    const dm = degree.match(DEGREE_RE)
    if (dm && degree.length > dm[0].length) field = degree.slice(dm[0].length).trim()

    entries.push({ school: school.trim(), degree: degree.trim(), field, startDate, endDate })
  }
  return entries
}

function parseProjects(lines) {
  const projects = []
  let current = null
  for (const raw of lines) {
    const isBullet = /^[•\-*–—▪·]\s*/.test(raw)
    const line = raw.replace(/^[•\-*–—▪·]\s*/, "").trim()
    if (!line) continue
    if (ANNOTATION_RE.test(line)) continue
    if ((isBullet || /^(https?:|github|gitlab|bitbucket|demo|live|link)/i.test(line)) && current) {
      current.description += (current.description ? " " : "") + line
      continue
    }
    const parts = line.split(/\s*[–—-]\s*|\s*:\s*/).filter(Boolean)
    current = {
      name: parts[0]?.trim() || line,
      description: parts.slice(1).join(" — ").trim(),
      tech: "",
    }
    projects.push(current)
  }
  return projects
}

function parseCertifications(lines) {
  const certs = []
  for (const raw of lines) {
    const line = raw.replace(/^[•\-*–—▪·]\s*/, "").trim()
    if (!line) continue
    if (ANNOTATION_RE.test(line)) continue

    let text = line
    const yearMatch = text.match(/\b(?:19|20)\d{2}\b/)
    const year = yearMatch ? yearMatch[0] : ""
    if (yearMatch) text = text.replace(yearMatch[0], "")
    // Trailing ", May 2025" style dates (after the year is already removed).
    text = text.replace(new RegExp(`[,;]?\\s*${MONTH_RE}\\s*$`, "i"), "")
    text = text.replace(/[(),;\s–—-]+$/, "").trim()
    if (!text) continue

    // Prefer explicit separators; keep the en dash inside compound names
    // like "AWS Certified Solutions Architect – Associate" intact.
    const m = text.match(/^(.*?)(?:\s*\|\s*|\s+from\s+|\s+by\s+|\s+\(|\s+—\s+)(.*)$/i)
    let name = text
    let issuer = ""
    if (m) {
      name = m[1].trim()
      issuer = m[2].trim().replace(/[()]/g, "")
    }
    certs.push({ name, issuer, year })
  }
  return certs
}

export function basicParseResume(rawText) {
  const text = String(rawText || "").replace(/\r/g, "").trim()
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean)
  const lower = text.toLowerCase()

  const email = text.match(/[\w.+-]+@[\w-]+\.[\w.-]+/)?.[0] || ""
  const phone = text.match(/(?:\+?\d[\d\s().-]{7,}\d)/)?.[0]?.trim() || ""
  const stripUrl = (u) => u.replace(/[),.;]+$/, "")
  // Accept both "https://linkedin.com/..." and bare "linkedin.com/in/..."
  const linkedin = text.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/[^\s]+/i)?.[0]?.replace(/[),.;]+$/, "") || ""
  const github = text.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/[^\s]+/i)?.[0]?.replace(/[),.;]+$/, "") || ""
  const websiteMatch = text.match(/https?:\/\/(?!.*(?:linkedin|github))[^\s]+/i)
  const website = websiteMatch ? stripUrl(websiteMatch[0]) : ""

  const { sections, headerLines } = splitSections(lines)
  const { fullName, title, location } = parseHeader(headerLines)

  return {
    fullName,
    title,
    email,
    phone,
    location,
    website,
    linkedin,
    github,
    summary: extractSummary(sections, headerLines),
    skills: extractSkills(sections, lower),
    experience: parseExperience(sections.experience || []),
    education: parseEducation(sections.education || []),
    projects: parseProjects(sections.projects || []),
    certifications: parseCertifications(sections.certifications || []),
  }
}
