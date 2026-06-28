"use client"
import { useEffect } from "react"

export const useKeyboardShortcuts = (shortcuts) => {
  useEffect(() => {
    const handler = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA" || e.target.isContentEditable) return

      const key = [e.ctrlKey && "ctrl", e.metaKey && "meta", e.shiftKey && "shift", e.altKey && "alt", e.key.toLowerCase()].filter(Boolean).join("+")

      if (shortcuts[key]) {
        e.preventDefault()
        shortcuts[key](e)
      }
    }

    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
  }, [shortcuts])
}
