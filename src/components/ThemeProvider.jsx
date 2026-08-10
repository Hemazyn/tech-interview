"use client"
import { createContext, useContext, useEffect, useState } from "react"

const ThemeContext = createContext({
  theme: "system",
  setTheme: () => {},
  resolvedTheme: "light",
})

export const ThemeProvider = ({ children }) => {
  const [theme, setThemeState] = useState("system")
  const [resolvedTheme, setResolvedTheme] = useState("light")

  // Load the persisted preference after hydration. Children always render so
  // server-rendered HTML stays fully indexable (no client-only shell).
  useEffect(() => {
    const stored = localStorage.getItem("theme") || "system"
    setThemeState(stored)
  }, [])

  // Apply the resolved theme to <html> after mount / on change.
  // A tiny inline boot script in the root layout pre-applies the class
  // before first paint to avoid a flash of the wrong theme.
  useEffect(() => {
    const root = document.documentElement

    const applyTheme = (t) => {
      if (t === "dark") {
        root.classList.add("dark")
        setResolvedTheme("dark")
      } else {
        root.classList.remove("dark")
        setResolvedTheme("light")
      }
    }

    if (theme === "system") {
      const mq = window.matchMedia("(prefers-color-scheme: dark)")
      applyTheme(mq.matches ? "dark" : "light")
      const handler = (e) => applyTheme(e.matches ? "dark" : "light")
      mq.addEventListener("change", handler)
      return () => mq.removeEventListener("change", handler)
    }

    applyTheme(theme)
  }, [theme])

  const setTheme = (t) => {
    setThemeState(t)
    localStorage.setItem("theme", t)
  }

  return <ThemeContext.Provider value={{ theme, setTheme, resolvedTheme }}>{children}</ThemeContext.Provider>
}

export const useTheme = () => useContext(ThemeContext)
