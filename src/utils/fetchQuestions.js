export async function fetchQuestions({ role, field, experience, category, difficulty, numQuestions, company }) {
  const query = new URLSearchParams({
    role,
    field,
    experience,
    category,
    difficulty,
    numQuestions: numQuestions.toString(),
  })
  if (company) query.set("company", company)

  const response = await fetch(`/api/generateQuestions?${query.toString()}`)

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(errorData.error || "Failed to fetch questions")
  }

  const data = await response.json()
  return data
}
