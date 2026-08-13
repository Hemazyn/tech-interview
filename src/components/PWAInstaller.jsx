"use client"
import { useEffect, useState } from "react"
import { FiDownload, FiX, FiSmartphone, FiShare2, FiHome } from "react-icons/fi"

const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent || "") && !window.MSStream

/**
 * Registers the service worker (production builds) and surfaces an
 * "Install Prepio" card:
 *
 * - Android Chrome / desktop: native `beforeinstallprompt` → `prompt()`.
 * - iOS Safari (and other browsers that never fire the event): a manual
 *   guide modal (Share → Add to Home Screen), since iOS has no install API.
 */
export default function PWAInstaller() {
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [installed, setInstalled] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const [standalone, setStandalone] = useState(false)
  const [ios, setIos] = useState(false)
  const [showGuide, setShowGuide] = useState(false)

  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => {})
    }

    setIos(isIOS())
    setStandalone(window.matchMedia?.("(display-mode: standalone)").matches || navigator.standalone === true)

    const onPrompt = (e) => {
      e.preventDefault()
      setDeferredPrompt(e)
    }
    const onInstalled = () => {
      setInstalled(true)
      setDeferredPrompt(null)
      setDismissed(false)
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

  // Already installed → nothing to show.
  if (installed || standalone) return null

  // No install path available (desktop Safari, etc.) → stay quiet.
  const showBanner = deferredPrompt || ios
  if (!showBanner || dismissed) return null

  return (
    <>
      <div
        className="fixed right-4 bottom-4 z-50 flex items-center gap-3 rounded-2xl p-3 shadow-2xl sm:right-6 sm:bottom-6"
        style={{ background: "var(--card)", border: "1px solid var(--card-border)", animation: "fadeInUp 0.4s ease", maxWidth: "calc(100vw - 2rem)" }}
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-blue-600">
          {ios ? <FiSmartphone size={16} className="text-white" /> : <FiDownload size={16} className="text-white" />}
        </div>
        <div className="min-w-0">
          <span className="block text-sm font-bold" style={{ color: "var(--foreground)" }}>
            Install Prepio
          </span>
          <span className="block text-[11px]" style={{ color: "var(--muted)" }}>
            {ios ? "Add to your home screen" : "Works offline, feels like an app"}
          </span>
        </div>
        <button
          onClick={ios ? () => setShowGuide(true) : handleInstall}
          className="shrink-0 rounded-xl px-4 py-2 text-xs font-bold text-white transition-transform hover:scale-105"
          style={{ background: "var(--accent)" }}
        >
          {ios ? "How?" : "Install"}
        </button>
        <button
          onClick={() => setDismissed(true)}
          aria-label="Dismiss install prompt"
          className="shrink-0 rounded-full p-1.5"
          style={{ color: "var(--muted)" }}
        >
          <FiX size={14} />
        </button>
      </div>

      {/* Manual install guide (iOS) */}
      {showGuide && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-label="How to install Prepio">
          <div className="drawer-backdrop absolute inset-0" style={{ background: "rgba(2, 6, 23, 0.6)", backdropFilter: "blur(4px)" }} onClick={() => setShowGuide(false)} />
          <div className="relative m-4 w-full max-w-sm rounded-2xl p-6 shadow-2xl" style={{ background: "var(--card)", border: "1px solid var(--card-border)", animation: "fadeInUp 0.3s ease" }}>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-base font-black" style={{ color: "var(--foreground)" }}>
                <FiSmartphone size={16} style={{ color: "var(--accent)" }} /> Install Prepio
              </h3>
              <button onClick={() => setShowGuide(false)} aria-label="Close install guide" className="rounded-full p-1.5" style={{ color: "var(--muted)" }}>
                <FiX size={16} />
              </button>
            </div>
            <p className="mb-4 text-xs leading-relaxed" style={{ color: "var(--muted)" }}>
              iOS doesn&apos;t allow web apps to install themselves — but adding Prepio to your home screen takes 10 seconds:
            </p>
            <ol className="flex flex-col gap-3">
              {[
                { icon: <FiShare2 size={15} />, step: "Tap the Share button in your browser's toolbar (square with an up arrow)." },
                { icon: <FiHome size={15} />, step: 'Scroll down and tap "Add to Home Screen".' },
                { icon: <FiDownload size={15} />, step: 'Confirm with "Add". Prepio now lives on your home screen, full-screen and offline-ready.' },
              ].map(({ icon, step }, i) => (
                <li key={i} className="flex items-start gap-3 rounded-xl p-3" style={{ background: "var(--background)", border: "1px solid var(--card-border)" }}>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg" style={{ background: "var(--accent-light)", color: "var(--accent)" }}>
                    {icon}
                  </span>
                  <p className="text-xs leading-relaxed" style={{ color: "var(--foreground)" }}>
                    <strong className="mr-1" style={{ color: "var(--accent)" }}>{i + 1}.</strong>
                    {step}
                  </p>
                </li>
              ))}
            </ol>
            <button onClick={() => setShowGuide(false)} className="mt-5 w-full rounded-xl py-2.5 text-xs font-bold text-white" style={{ background: "linear-gradient(135deg, var(--accent), #3b82f6)" }}>
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  )
}
