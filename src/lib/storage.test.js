import {
  saveSes,
  getSessions,
  deleteSession,
  clearSessions,
  getBookmarks,
  saveBookmark,
  removeBookmark,
  isBookmarked,
  getPreferences,
  savePreferences,
  updateStreak,
  getStreaks,
  getAggregateStats,
} from "./storage"

describe("storage — sessions", () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it("saves a session with id and timestamp", () => {
    const saved = saveSes({ role: "Frontend Developer", accuracy: 80, totalQuestions: 5, correct: 4, incorrect: 1 })
    expect(saved.id).toBeDefined()
    expect(saved.createdAt).toBeDefined()
    const sessions = getSessions()
    expect(sessions).toHaveLength(1)
    expect(sessions[0].role).toBe("Frontend Developer")
  })

  it("prepends new sessions and caps history at 50", () => {
    for (let i = 0; i < 55; i++) saveSes({ role: `Role ${i}` })
    const sessions = getSessions()
    expect(sessions).toHaveLength(50)
    expect(sessions[0].role).toBe("Role 54")
  })

  it("deletes a single session by id", () => {
    const first = saveSes({ role: "A" })
    saveSes({ role: "B" })
    deleteSession(first.id)
    const sessions = getSessions()
    expect(sessions).toHaveLength(1)
    expect(sessions[0].role).toBe("B")
  })

  it("clears all sessions", () => {
    saveSes({ role: "A" })
    clearSessions()
    expect(getSessions()).toEqual([])
  })

  it("returns an empty array when storage is corrupted", () => {
    localStorage.setItem("tip_sessions", "{not valid json")
    expect(getSessions()).toEqual([])
  })
})

describe("storage — bookmarks", () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it("saves and retrieves bookmarks", () => {
    const q = { question: "What is React?", options: ["A", "B"], correctAnswer: "A" }
    expect(saveBookmark(q)).toBe(true)
    expect(getBookmarks()).toHaveLength(1)
    expect(isBookmarked(q.question)).toBe(true)
  })

  it("rejects duplicate bookmarks", () => {
    const q = { question: "What is React?" }
    saveBookmark(q)
    expect(saveBookmark(q)).toBe(false)
    expect(getBookmarks()).toHaveLength(1)
  })

  it("removes a bookmark by id", () => {
    saveBookmark({ question: "What is React?" })
    const id = getBookmarks()[0].id
    removeBookmark(id)
    expect(getBookmarks()).toHaveLength(0)
  })
})

describe("storage — preferences", () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it("returns defaults when nothing is stored", () => {
    expect(getPreferences()).toEqual({ defaultNumQuestions: 10, defaultDifficulty: "medium", soundEnabled: true, targetCompanies: [] })
  })

  it("merges saved preferences over defaults", () => {
    savePreferences({ defaultNumQuestions: 20 })
    expect(getPreferences().defaultNumQuestions).toBe(20)
    expect(getPreferences().defaultDifficulty).toBe("medium")
  })
})

describe("storage — streaks", () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it("starts a streak on first practice", () => {
    updateStreak()
    const streaks = getStreaks()
    expect(streaks.currentStreak).toBe(1)
    expect(streaks.lastPracticeDate).toBe(new Date().toDateString())
    expect(streaks.longestStreak).toBe(1)
  })

  it("does not double count same-day practice", () => {
    updateStreak()
    updateStreak()
    const streaks = getStreaks()
    expect(streaks.currentStreak).toBe(1)
    expect(streaks.totalSessions).toBe(2)
  })
})

describe("storage — aggregate stats", () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it("returns empty stats when no sessions exist", () => {
    expect(getAggregateStats()).toMatchObject({ totalSessions: 0, avgAccuracy: 0, totalQuestions: 0 })
  })

  it("computes accuracy and ranks fields", () => {
    saveSes({ field: "frontend", totalQuestions: 2, correct: 2, accuracy: 100 })
    saveSes({ field: "backend", totalQuestions: 2, correct: 1, accuracy: 50 })
    const stats = getAggregateStats()
    expect(stats.totalSessions).toBe(2)
    expect(stats.avgAccuracy).toBe(75)
    expect(stats.totalQuestions).toBe(4)
    expect(stats.strongFields[0].field).toBe("frontend")
    expect(stats.weakFields[0].field).toBe("backend")
  })
})
