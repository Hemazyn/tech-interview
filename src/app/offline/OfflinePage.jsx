"use client"
import Link from "next/link"
import { FiWifiOff, FiZap, FiHome } from "react-icons/fi"

export default function OfflinePage() {
  return (
    <div className="bg-grid flex min-h-screen w-full flex-col items-center justify-center px-5 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-2xl" style={{ background: "var(--accent-light)", color: "var(--accent)", border: "1px solid var(--accent)" }}>
        <FiWifiOff size={32} />
      </div>
      <h1 className="mt-6 text-3xl font-black tracking-tight sm:text-4xl" style={{ color: "var(--foreground)" }}>
        You&apos;re Offline
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
        Prepio&apos;s app shell is cached so you can still browse, but AI features need a connection. Reconnect and try again.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/"
          className="flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-bold text-white transition-transform hover:scale-105"
          style={{ background: "linear-gradient(135deg, var(--accent), #3b82f6)" }}
        >
          <FiHome size={15} /> Go Home
        </Link>
        <button
          onClick={() => window.location.reload()}
          className="flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-bold transition-transform hover:scale-105"
          style={{ background: "var(--card)", border: "1px solid var(--card-border)", color: "var(--foreground)" }}
        >
          <FiZap size={15} /> Retry
        </button>
      </div>
    </div>
  )
}
