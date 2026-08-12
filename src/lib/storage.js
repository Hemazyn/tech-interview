const KEYS = {
  SESSIONS: "tip_sessions",
  BOOKMARKS: "tip_bookmarks",
  PREFERENCES: "tip_preferences",
  STREAKS: "tip_streaks",
}

export const saveSes = (session) => {
  const existing = getSessions()
  const updated = [
    {
      ...session,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    },
    ...existing,
  ].slice(0, 50)
  localStorage.setItem(KEYS.SESSIONS, JSON.stringify(updated))
  updateStreak()
  return updated[0]
}

export const getSessions = () => {
  try {
    return JSON.parse(localStorage.getItem(KEYS.SESSIONS) || "[]")
  } catch {
    return []
  }
}

export const deleteSession = (id) => {
  const updated = getSessions().filter((s) => s.id !== id)
  localStorage.setItem(KEYS.SESSIONS, JSON.stringify(updated))
}

export const clearSessions = () => {
  localStorage.removeItem(KEYS.SESSIONS)
}

export const getBookmarks = () => {
  try {
    return JSON.parse(localStorage.getItem(KEYS.BOOKMARKS) || "[]")
  } catch {
    return []
  }
}

export const saveBookmark = (question) => {
  const existing = getBookmarks()
  const isDupe = existing.some((b) => b.question === question.question)
  if (isDupe) return false
  const updated = [{ ...question, id: crypto.randomUUID(), savedAt: new Date().toISOString() }, ...existing]
  localStorage.setItem(KEYS.BOOKMARKS, JSON.stringify(updated))
  return true
}

export const removeBookmark = (id) => {
  const updated = getBookmarks().filter((b) => b.id !== id)
  localStorage.setItem(KEYS.BOOKMARKS, JSON.stringify(updated))
}

export const isBookmarked = (question) => {
  return getBookmarks().some((b) => b.question === question)
}

export const getPreferences = () => {
  try {
    return JSON.parse(localStorage.getItem(KEYS.PREFERENCES) || '{"defaultNumQuestions":10,"defaultDifficulty":"medium","soundEnabled":true,"targetCompanies":[]}')
  } catch {
    return { defaultNumQuestions: 10, defaultDifficulty: "medium", soundEnabled: true, targetCompanies: [] }
  }
}

export const savePreferences = (prefs) => {
  const current = getPreferences()
  localStorage.setItem(KEYS.PREFERENCES, JSON.stringify({ ...current, ...prefs }))
}

export const updateStreak = () => {
  try {
    const today = new Date().toDateString()
    const data = JSON.parse(localStorage.getItem(KEYS.STREAKS) || '{"currentStreak":0,"lastPracticeDate":null,"longestStreak":0,"totalSessions":0}')
    const lastDate = data.lastPracticeDate

    if (lastDate === today) {
      data.totalSessions = (data.totalSessions || 0) + 1
    } else {
      const yesterday = new Date()
      yesterday.setDate(yesterday.getDate() - 1)

      if (lastDate === yesterday.toDateString()) {
        data.currentStreak = (data.currentStreak || 0) + 1
      } else {
        data.currentStreak = 1
      }

      data.lastPracticeDate = today
      data.totalSessions = (data.totalSessions || 0) + 1
      data.longestStreak = Math.max(data.longestStreak || 0, data.currentStreak)
    }

    localStorage.setItem(KEYS.STREAKS, JSON.stringify(data))
    return data
  } catch {
    return null
  }
}

export const getStreaks = () => {
  try {
    return JSON.parse(localStorage.getItem(KEYS.STREAKS) || '{"currentStreak":0,"lastPracticeDate":null,"longestStreak":0,"totalSessions":0}')
  } catch {
    return { currentStreak: 0, lastPracticeDate: null, longestStreak: 0, totalSessions: 0 }
  }
}

export const getAggregateStats = () => {
  const sessions = getSessions()
  if (!sessions.length)
    return {
      totalSessions: 0,
      avgAccuracy: 0,
      totalQuestions: 0,
      strongFields: [],
      weakFields: [],
      bestCategory: null,
    }

  const totalSessions = sessions.length
  const totalQuestions = sessions.reduce((a, s) => a + (s.totalQuestions || 0), 0)
  const avgAccuracy = Math.round(sessions.reduce((a, s) => a + (s.accuracy || 0), 0) / totalSessions)

  const fieldMap = {}
  sessions.forEach((s) => {
    if (!s.field) return
    if (!fieldMap[s.field]) fieldMap[s.field] = { total: 0, correct: 0, count: 0 }
    fieldMap[s.field].correct += s.correct || 0
    fieldMap[s.field].total += s.totalQuestions || 0
    fieldMap[s.field].count += 1
  })

  const fields = Object.entries(fieldMap).map(([field, data]) => ({
    field,
    accuracy: data.total > 0 ? Math.round((data.correct / data.total) * 100) : 0,
    sessions: data.count,
  }))

  const sorted = [...fields].sort((a, b) => b.accuracy - a.accuracy)

  return {
    totalSessions,
    avgAccuracy,
    totalQuestions,
    strongFields: sorted.slice(0, 3),
    weakFields: sorted.slice(-3).reverse(),
    recentSessions: sessions.slice(0, 5),
  }
}
