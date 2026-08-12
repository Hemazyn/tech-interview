import { getResume, saveResume, clearResume, getResumeRawText, saveResumeRawText, hasResume, normalizeResume, EMPTY_RESUME, resumeToText } from "./resume"

describe("resume — storage", () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it("returns null when no resume is saved", () => {
    expect(getResume()).toBeNull()
  })

  it("saves and retrieves a resume", () => {
    const resume = { fullName: "Jane Doe", title: "Frontend Engineer", skills: ["React", "TypeScript"] }
    saveResume(resume)
    const saved = getResume()
    expect(saved.fullName).toBe("Jane Doe")
    expect(saved.skills).toEqual(["React", "TypeScript"])
  })

  it("normalizes partial payloads into the full shape", () => {
    saveResume({ fullName: "Jane" })
    const saved = getResume()
    expect(saved).toEqual({ ...EMPTY_RESUME, fullName: "Jane" })
    expect(Array.isArray(saved.experience)).toBe(true)
    expect(saved.email).toBe("")
  })

  it("sanitizes non-array fields", () => {
    const normalized = normalizeResume({ skills: "not-an-array", experience: null, summary: 123 })
    expect(normalized.skills).toEqual([])
    expect(normalized.experience).toEqual([])
    expect(normalized.summary).toBe("")
  })

  it("clears resume and raw text", () => {
    saveResume({ fullName: "Jane" })
    saveResumeRawText("raw text")
    clearResume()
    expect(getResume()).toBeNull()
    expect(getResumeRawText()).toBe("")
  })

  it("hasResume is false for an empty profile and true when populated", () => {
    expect(hasResume()).toBe(false)
    saveResume({ fullName: "Jane" })
    expect(hasResume()).toBe(true)
  })
})

describe("resume — resumeToText", () => {
  it("serializes the structured resume into prompt text", () => {
    const text = resumeToText({
      fullName: "Jane Doe",
      title: "Frontend Engineer",
      skills: ["React", "TypeScript"],
      experience: [{ role: "Engineer", company: "Acme", startDate: "2021", endDate: "Present", description: "Built things" }],
    })
    expect(text).toContain("Jane Doe")
    expect(text).toContain("React, TypeScript")
    expect(text).toContain("Built things")
  })

  it("appends the raw text when provided", () => {
    const text = resumeToText({ fullName: "Jane" }, "RAW RESUME CONTENT")
    expect(text).toContain("=== ORIGINAL RESUME TEXT ===")
    expect(text).toContain("RAW RESUME CONTENT")
  })
})
