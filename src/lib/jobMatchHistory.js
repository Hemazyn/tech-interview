const KEY = "prepio_job_analyses"
const MAX = 20

export const getJobAnalyses = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]")
  } catch {
    return []
  }
}

export const getJobAnalysisById = (id) => getJobAnalyses().find((a) => a.id === id)

export const saveJobAnalysis = (analysis) => {
  const existing = getJobAnalyses()
  const updated = [
    {
      ...analysis,
      id: analysis.id || crypto.randomUUID(),
      savedAt: new Date().toISOString(),
    },
    ...existing,
  ].slice(0, MAX)
  localStorage.setItem(KEY, JSON.stringify(updated))
  return updated[0]
}

export const deleteJobAnalysis = (id) => {
  const updated = getJobAnalyses().filter((a) => a.id !== id)
  localStorage.setItem(KEY, JSON.stringify(updated))
}

export const clearJobAnalyses = () => localStorage.removeItem(KEY)
