import { parseJsonContent } from "./ai"

describe("parseJsonContent", () => {
  it("parses plain JSON", () => {
    expect(parseJsonContent('{"a": 1}')).toEqual({ a: 1 })
  })

  it("strips markdown code fences", () => {
    expect(parseJsonContent('```json\n{"a": 1}\n```')).toEqual({ a: 1 })
    expect(parseJsonContent('```\n{"a": 1}\n```')).toEqual({ a: 1 })
  })

  it("extracts JSON embedded in prose", () => {
    const content = 'Here you go:\n\n{"score": 42, "ok": true}\n\nGood luck!'
    expect(parseJsonContent(content)).toEqual({ score: 42, ok: true })
  })

  it("handles JSON with nested braces and strings", () => {
    const content = '{"nested": {"deep": "a } b"}, "arr": [1, 2]}'
    expect(parseJsonContent(content)).toEqual({ nested: { deep: "a } b" }, arr: [1, 2] })
  })

  it("returns null for invalid content", () => {
    expect(parseJsonContent("no json here")).toBeNull()
    expect(parseJsonContent("{broken")).toBeNull()
  })

  it("returns null for empty input", () => {
    expect(parseJsonContent("")).toBeNull()
  })
})
