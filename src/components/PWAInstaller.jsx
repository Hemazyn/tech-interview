"use client"
import { useEffect, useState } from "react"
import { FiDownload, FiX } from "react-icons/fi"

/**
 * Registers the service worker (production builds) and surfaces an
 * "Install Prepio" button when the browser fires beforeinstallprompt.
 */
export default function PWAInstaller() {
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [installed, setInstalled] = useState(false)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => {})
    }

    const onPrompt = (e) => {
      e.preventDefault()
      setDeferredPrompt(e)
    }
    const onInstalled = () => {
      setInstalled(true)
      setDeferredPrompt(null)
    }

    window.addEventListener("beforeinstallprompt", onPrompt)
    window.addEventListener("appinstalled", onInstalled)
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt)
      window.removeEventListener("appinstalled", onInstalled)
    }
  }, [])

  const handleInstall = async () => {
    if (!deferredPrompt) return
    deferredPrompt.prompt()
    await deferredPrompt.userChoice
    setDeferredPrompt(null)
  }

  if (installed || dismissed || !deferredPrompt) return null

  return (
    <div className="fixed right-4 bottom-4 z-50 flex items-center gap-3 rounded-2xl p-3 shadow-2xl sm:right-6 sm:bottom-6" style={{ background: "var(--card)", border: "1px solid var(--card-border)", animation: "fadeInUp 0.4s ease" }}>
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-blue-600">
        <FiDownload size={16} className="text-white" />
      </div>
      <div className="flex flex-col">
        <span className="text-sm font-bold" style={{ color: "var(--foreground)" }}>
          Install Prepio
        </span>
        <span className="text-[11px]" style={{ color: "var(--muted)" }}>
          Works offline, feels like an app
        </span>
      </div>
      <button onClick={handleInstall} className="rounded-xl px-4 py-2 text-xs font-bold text-white transition-transform hover:scale-105" style={{ background: "var(--accent)" }}>
        Install
      </button>
      <button onClick={() => setDismissed(true)} aria-label="Dismiss install prompt" className="rounded-full p-1.5" style={{ color: "var(--muted)" }}>
        <FiX size={14} />
      </button>
    </div>
  )
}
