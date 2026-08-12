"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ThemeSwitcher, Brand } from "@/components"
import { useState, useEffect } from "react"
import { FiHome, FiGrid, FiBookOpen, FiMenu, FiX, FiCrosshair, FiMessageSquare, FiUser, FiArrowRight } from "react-icons/fi"

const navLinks = [
  { href: "/", label: "Home", icon: <FiHome size={16} /> },
  { href: "/match", label: "Job Match", icon: <FiCrosshair size={16} /> },
  { href: "/interview", label: "Mock Interview", icon: <FiMessageSquare size={16} /> },
  { href: "/dashboard", label: "Dashboard", icon: <FiGrid size={16} /> },
  { href: "/resources", label: "Resources", icon: <FiBookOpen size={16} /> },
  { href: "/profile", label: "My Resume", icon: <FiUser size={16} /> },
]

const isActive = (pathname, href) => (href === "/" ? pathname === "/" : pathname?.startsWith(href))

/** Shared link list used by the desktop sidebar and the mobile drawer. */
const NavList = ({ pathname }) => (
  <nav className="flex flex-col gap-1" aria-label="Main navigation">
    {navLinks.map(({ href, label, icon }) => (
      <Link key={href} href={href} className={`nav-link ${isActive(pathname, href) ? "nav-link-active" : ""}`}>
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg" style={{ background: isActive(pathname, href) ? "var(--accent-light)" : "var(--background)", border: "1px solid var(--card-border)" }}>
          {icon}
        </span>
        {label}
      </Link>
    ))}
  </nav>
)

const SidebarFooter = () => (
  <div className="flex flex-col gap-3 border-t p-4" style={{ borderColor: "var(--card-border)" }}>
    <Link
      href="/match"
      className="btn-gradient flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold"
    >
      <FiCrosshair size={13} /> Analyze a Job <FiArrowRight size={12} />
    </Link>
    <div className="flex items-center justify-between gap-2">
      <span className="text-[10px] font-semibold tracking-wide uppercase" style={{ color: "var(--muted)" }}>
        Theme
      </span>
      <ThemeSwitcher compact />
    </div>
  </div>
)

const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false)
  const pathname = usePathname()

  // Close the drawer on navigation
  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  // Drawer a11y: Escape to close + lock body scroll while open
  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e) => {
      if (e.key === "Escape") setMenuOpen(false)
    }
    document.addEventListener("keydown", onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [menuOpen])

  return (
    <>
      {/* ── Desktop sidebar ── */}
      <aside className="app-sidebar">
        <div className="border-b p-5" style={{ borderColor: "var(--card-border)" }}>
          <Brand size={38} />
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          <p className="mb-2 px-2 text-[10px] font-bold tracking-[0.16em] uppercase" style={{ color: "var(--muted)" }}>
            Menu
          </p>
          <NavList pathname={pathname} />
        </div>
        <SidebarFooter />
      </aside>

      {/* ── Mobile top bar ── */}
      <div className="app-topbar">
        <Brand size={34} />
        <button
          onClick={() => setMenuOpen((v) => !v)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          className="flex h-10 w-10 items-center justify-center rounded-xl transition-colors"
          style={{ background: "var(--card)", border: "1px solid var(--card-border)", color: "var(--foreground)" }}
        >
          {menuOpen ? <FiX size={18} /> : <FiMenu size={18} />}
        </button>
      </div>

      {/* ── Mobile drawer ── */}
      {menuOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <div className="drawer-backdrop absolute inset-0" style={{ background: "rgba(2, 6, 23, 0.55)", backdropFilter: "blur(3px)" }} onClick={() => setMenuOpen(false)} />
          <div className="drawer-panel absolute inset-y-0 left-0 flex w-[280px] max-w-[85vw] flex-col shadow-2xl" style={{ background: "var(--sidebar-bg)", borderRight: "1px solid var(--card-border)" }}>
            <div className="flex items-center justify-between border-b p-4" style={{ borderColor: "var(--card-border)" }}>
              <Brand size={34} />
              <button
                onClick={() => setMenuOpen(false)}
                aria-label="Close navigation"
                className="flex h-9 w-9 items-center justify-center rounded-xl"
                style={{ background: "var(--card)", border: "1px solid var(--card-border)", color: "var(--foreground)" }}
              >
                <FiX size={16} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <NavList pathname={pathname} />
            </div>
            <SidebarFooter />
          </div>
        </div>
      )}
    </>
  )
}

export default Header
