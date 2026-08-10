import { fetchQuestions } from "./fetchQuestions"

const params = {
  role: "Frontend Developer",
  field: "software&development",
  experience: "junior",
  category: "technical",
  difficulty: "medium",
  numQuestions: 5,
}

const mockFetch = (impl) => {
  global.fetch = jest.fn(impl)
}

describe("fetchQuestions", () => {
  afterEach(() => {
    // global.fetch is not defined by the jsdom environment; remove the mock
    // so it never leaks into other suites.
    delete global.fetch
  })

  it("requests /api/generateQuestions with encoded query params", async () => {
    mockFetch(() =>
      Promise.resolve({ ok: true, json: async () => ({ questions: [{ question: "Q1" }] }) })
    )

    const data = await fetchQuestions(params)

    expect(global.fetch).toHaveBeenCalledTimes(1)
    const url = global.fetch.mock.calls[0][0]
    expect(url).toContain("/api/generateQuestions?")
    expect(url).toContain("role=Frontend+Developer")
    expect(url).toContain("field=software%26development")
    expect(url).toContain("numQuestions=5")
    expect(data.questions).toHaveLength(1)
  })

  it("throws the API error message when the response is not ok", async () => {
    mockFetch(() => Promise.resolve({ ok: false, json: async () => ({ error: "No questions generated" }) }))

    await expect(fetchQuestions(params)).rejects.toThrow("No questions generated")
  })

  it("throws a generic error when the error body cannot be parsed", async () => {
    mockFetch(() =>
      Promise.resolve({
        ok: false,
        json: async () => {
          throw new Error("bad body")
        },
      })
    )

    await expect(fetchQuestions(params)).rejects.toThrow("Failed to fetch questions")
  })

  it("propagates network failures", async () => {
    mockFetch(() => Promise.reject(new Error("Network down")))
    await expect(fetchQuestions(params)).rejects.toThrow("Network down")
  })
})
