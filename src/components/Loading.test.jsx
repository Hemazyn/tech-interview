import { render, screen } from "@testing-library/react"
import Loading from "./Loading"

describe("Loading", () => {
  it("shows the default message", () => {
    render(<Loading />)
    expect(screen.getByText("Generating your questions...")).toBeInTheDocument()
  })

  it("shows a custom message", () => {
    render(<Loading message="AI is crafting your questions..." />)
    expect(screen.getByText("AI is crafting your questions...")).toBeInTheDocument()
  })
})
