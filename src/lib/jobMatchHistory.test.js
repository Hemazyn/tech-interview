import { getJobAnalyses, getJobAnalysisById, saveJobAnalysis, deleteJobAnalysis, clearJobAnalyses } from "./jobMatchHistory"

describe("jobMatchHistory", () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it("starts empty", () => {
    expect(getJobAnalyses()).toEqual([])
  })

  it("saves analyses with id and timestamp, most recent first", () => {
    saveJobAnalysis({ jobTitle: "Frontend Engineer", matchScore: 85 })
    saveJobAnalysis({ jobTitle: "Backend Engineer", matchScore: 40 })
    const list = getJobAnalyses()
    expect(list).toHaveLength(2)
    expect(list[0].jobTitle).toBe("Backend Engineer")
    expect(list[0].id).toBeDefined()
    expect(list[0].savedAt).toBeDefined()
  })

  it("caps history at 20 entries", () => {
    for (let i = 0; i < 25; i++) saveJobAnalysis({ jobTitle: `Role ${i}`, matchScore: i })
    expect(getJobAnalyses()).toHaveLength(20)
  })

  it("finds an analysis by id", () => {
    const saved = saveJobAnalysis({ jobTitle: "Frontend Engineer", matchScore: 85 })
    expect(getJobAnalysisById(saved.id).matchScore).toBe(85)
    expect(getJobAnalysisById("missing")).toBeUndefined()
  })

  it("deletes an analysis by id", () => {
    const first = saveJobAnalysis({ jobTitle: "A" })
    saveJobAnalysis({ jobTitle: "B" })
    deleteJobAnalysis(first.id)
    expect(getJobAnalyses().map((a) => a.jobTitle)).toEqual(["B"])
  })

  it("clears all analyses", () => {
    saveJobAnalysis({ jobTitle: "A" })
    clearJobAnalyses()
    expect(getJobAnalyses()).toEqual([])
  })

  it("tolerates corrupted storage", () => {
    localStorage.setItem("prepio_job_analyses", "{broken")
    expect(getJobAnalyses()).toEqual([])
  })
})
