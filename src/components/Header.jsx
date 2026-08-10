"use client"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ThemeSwitcher } from "@/components"
import { useState, useEffect } from "react"
import { FiZap, FiGrid, FiHome, FiBookOpen } from "react-icons/fi"

const Header = () => {
  const [scrolled, setScrolled] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  return (
    <header
      className={`fixed top-0 z-50 w-full transition-all duration-300`}
      style={{
        background: scrolled ? "rgba(10,15,30,0.85)" : "transparent",
        backdropFilter: scrolled ? "blur(16px)" : "none",
        borderBottom: scrolled ? "1px solid var(--card-border)" : "none",
      }}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3">
        {/* Logo */}
        <Link href="/" className="group flex items-center gap-2.5 transition-opacity hover:opacity-80">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-blue-600 shadow-md">
            <FiZap size={18} className="text-white" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-sm font-bold tracking-tight" style={{ color: "var(--foreground)" }}>
              TIP
            </span>
            <span className="text-[10px] font-medium tracking-widest uppercase" style={{ color: "var(--muted)" }}>
              Interview Prep
            </span>
          </div>
        </Link>

        {/* Nav */}
        <div className="flex items-center gap-2">
          {pathname !== "/" && (
            <Link
              href="/"
              className="hidden items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all sm:flex"
              style={{
                color: "var(--muted)",
                border: "1px solid var(--card-border)",
                background: "var(--card)",
              }}
            >
              <FiHome size={13} /> Home
            </Link>
          )}

          <Link
            href="/dashboard"
            className={`hidden items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all sm:flex ${pathname === "/dashboard" ? "text-white" : ""}`}
            style={{
              background: pathname === "/dashboard" ? "var(--accent)" : "var(--card)",
              color: pathname === "/dashboard" ? "white" : "var(--muted)",
              border: "1px solid var(--card-border)",
            }}
          >
            <FiGrid size={13} /> Dashboard
          </Link>

          <Link
            href="/resources"
            className={`hidden items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all sm:flex ${pathname === "/resources" ? "text-white" : ""}`}
            style={{
              background: pathname === "/resources" ? "var(--accent)" : "var(--card)",
              color: pathname === "/resources" ? "white" : "var(--muted)",
              border: "1px solid var(--card-border)",
            }}
          >
            <FiBookOpen size={13} /> Resources
          </Link>

          <ThemeSwitcher />
        </div>
      </div>
    </header>
  )
}

export default Header
