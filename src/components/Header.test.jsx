import { render, screen } from "@testing-library/react"
import Header from "./Header"
import { usePathname } from "next/navigation"

jest.mock("next/navigation", () => ({
  usePathname: jest.fn(),
}))

describe("Header", () => {
  beforeEach(() => {
    usePathname.mockReturnValue("/")
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  it("renders the logo and app name", () => {
    render(<Header />)
    expect(screen.getByText("TIP")).toBeInTheDocument()
    expect(screen.getByText("Interview Prep")).toBeInTheDocument()
  })

  it("always shows the Dashboard link", () => {
    render(<Header />)
    expect(screen.getByRole("link", { name: /dashboard/i })).toBeInTheDocument()
  })

  it("always shows the Resources link", () => {
    render(<Header />)
    expect(screen.getByRole("link", { name: /resources/i })).toBeInTheDocument()
    expect(screen.getByRole("link", { name: /resources/i })).toHaveAttribute("href", "/resources")
  })

  it("shows the Home link on non-home pages", () => {
    usePathname.mockReturnValue("/dashboard")
    render(<Header />)
    expect(screen.getByRole("link", { name: /home/i })).toBeInTheDocument()
  })

  it("hides the Home link on the home page", () => {
    usePathname.mockReturnValue("/")
    render(<Header />)
    expect(screen.queryByRole("link", { name: /home/i })).not.toBeInTheDocument()
  })

  it("renders the theme switcher", () => {
    render(<Header />)
    expect(screen.getByTitle("System")).toBeInTheDocument()
    expect(screen.getByTitle("Light")).toBeInTheDocument()
    expect(screen.getByTitle("Dark")).toBeInTheDocument()
  })
})
