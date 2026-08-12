import { render, screen, fireEvent } from "@testing-library/react"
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

  it("renders the brand (sidebar + mobile top bar)", () => {
    render(<Header />)
    expect(screen.getAllByText("Prepio").length).toBeGreaterThan(0)
    expect(screen.getAllByText("Interview Prep").length).toBeGreaterThan(0)
  })

  it("shows the Job Match, Mock Interview, Dashboard, Resources and Resume links in the sidebar", () => {
    render(<Header />)
    expect(screen.getByRole("link", { name: /job match/i })).toHaveAttribute("href", "/match")
    expect(screen.getByRole("link", { name: /mock interview/i })).toHaveAttribute("href", "/interview")
    expect(screen.getByRole("link", { name: /dashboard/i })).toHaveAttribute("href", "/dashboard")
    expect(screen.getByRole("link", { name: /resources/i })).toHaveAttribute("href", "/resources")
    expect(screen.getByRole("link", { name: /resume/i })).toHaveAttribute("href", "/profile")
  })

  it("always shows the Home link in the sidebar", () => {
    render(<Header />)
    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/")
  })

  it("highlights the active page link", () => {
    usePathname.mockReturnValue("/dashboard")
    render(<Header />)
    const dashboard = screen.getByRole("link", { name: /dashboard/i })
    expect(dashboard.className).toContain("nav-link-active")
  })

  it("renders the theme switcher in the sidebar", () => {
    render(<Header />)
    expect(screen.getByTitle("System")).toBeInTheDocument()
    expect(screen.getByTitle("Light")).toBeInTheDocument()
    expect(screen.getByTitle("Dark")).toBeInTheDocument()
  })

  it("opens the mobile menu on hamburger click", () => {
    render(<Header />)
    const button = screen.getByRole("button", { name: /open menu/i })
    fireEvent.click(button)
    expect(screen.getByRole("button", { name: /close menu/i })).toBeInTheDocument()
    // The drawer is now open, so the nav links exist in both the sidebar and the drawer
    expect(screen.getAllByRole("link", { name: /job match/i }).length).toBeGreaterThan(1)
  })

  it("closes the mobile menu on drawer close button", () => {
    render(<Header />)
    fireEvent.click(screen.getByRole("button", { name: /open menu/i }))
    fireEvent.click(screen.getByRole("button", { name: /close navigation/i }))
    expect(screen.queryByRole("button", { name: /close navigation/i })).not.toBeInTheDocument()
  })
})
