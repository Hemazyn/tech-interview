"use client"
import { useState, useEffect, useCallback } from "react"
import { getPreferences, savePreferences } from "@/lib/storage"
import { companies } from "@/lib/companies"
import Notiflix from "notiflix"
import { FiSunrise, FiRefreshCw, FiTrendingUp, FiAlertCircle } from "react-icons/fi"

if (typeof window !== "undefined") {
  Notiflix.Notify.init({ position: "right-top", borderRadius: "12px", timeout: 3200, fontSize: "13px", distance: "16px" })
}

const BRIEFING_KEY = "prepio_daily_briefing"

export default function DailyBriefingCard() {
  const [companies_, setCompanies_] = useState([])
  const [briefing, setBriefing] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    const prefs = getPreferences()
    setCompanies_(Array.isArray(prefs.targetCompanies) ? prefs.targetCompanies : [])
  }, [])

  const loadCached = useCallback((names) => {
    try {
      const raw = localStorage.getItem(BRIEFING_KEY)
      if (!raw) return null
      const saved = JSON.parse(raw)
      const today = new Date().toDateString()
      if (saved?.date && new Date(saved.date).toDateString() === today) {
        return saved
      }
      return null
    } catch {
      return null
    }
  }, [])

  const fetchBriefing = useCallback(
    async (names, { force = false } = {}) => {
      if (!names.length) return
      if (!force) {
        const cached = loadCached(names)
        if (cached) {
          setBriefing(cached.briefing)
          return
        }
      }
      setLoading(true)
      setError(null)
      try {
        const res = await fetch("/api/dailyBriefing", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ companies: names, weakAreas: [] }),
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || "Failed to load briefing")
        setBriefing(data.briefing)
        localStorage.setItem(BRIEFING_KEY, JSON.stringify({ date: new Date().toISOString(), briefing: data.briefing }))
      } catch (err) {
        setError(err.message)
        Notiflix.Notify.failure(err.message)
      } finally {
        setLoading(false)
      }
    },
    [loadCached]
  )

  useEffect(() => {
    if (companies_.length) fetchBriefing(companies_)
  }, [companies_, fetchBriefing])

  const toggleCompany = (name) => {
    const next = companies_.includes(name) ? companies_.filter((c) => c !== name) : [...companies_, name]
    setCompanies_(next)
    savePreferences({ targetCompanies: next })
    if (next.length) fetchBriefing(next, { force: true })
    else setBriefing(null)
  }

  return (
    <div className="flex flex-col gap-4 rounded-2xl p-5" style={{ background: "var(--card)", border: "1px solid var(--card-border)" }}>
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-base font-black sm:text-lg" style={{ color: "var(--foreground)" }}>
          <FiSunrise size={18} style={{ color: "#f59e0b" }} /> Daily Heads-Up
        </h2>
        {companies_.length > 0 && (
          <button
            onClick={() => fetchBriefing(companies_, { force: true })}
            disabled={loading}
            className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors"
            style={{ background: "var(--background)", border: "1px solid var(--card-border)", color: "var(--muted)" }}
            title="Refresh today's briefing"
          >
            <FiRefreshCw size={12} className={loading ? "animate-spin" : ""} /> Refresh
          </button>
        )}
      </div>

      {/* Company picker */}
      <div className="flex flex-wrap gap-1.5">
        {companies.slice(0, 12).map(({ name, tier }) => {
          const active = companies_.includes(name)
          return (
            <button
              key={name}
              onClick={() => toggleCompany(name)}
              className="rounded-full px-3 py-1 text-[11px] font-bold transition-all"
              style={{
                background: active ? "var(--accent)" : "var(--background)",
                color: active ? "white" : "var(--muted)",
                border: `1px solid ${active ? "var(--accent)" : "var(--card-border)"}`,
              }}
              title={tier}
            >
              {name}
            </button>
          )
        })}
      </div>

      {!companies_.length && (
        <p className="text-xs leading-relaxed" style={{ color: "var(--muted)" }}>
          Pick the companies you&apos;re targeting (or dreaming of) and get a fresh daily briefing on what to be aware of — interview format quirks, hiring signals, and what to review today.
        </p>
      )}

      {/* Content */}
      {loading && (
        <div className="flex items-center gap-2 py-4 text-sm" style={{ color: "var(--muted)" }}>
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" /> Brewing today&apos;s heads-up...
        </div>
      )}

      {!loading && error && (
        <div className="flex items-start gap-2 rounded-xl p-3 text-xs" style={{ background: "#ef444410", border: "1px solid #ef444430", color: "#ef4444" }}>
          <FiAlertCircle size={14} className="mt-0.5 shrink-0" /> {error}
        </div>
      )}

      {!loading && briefing && (
        <div className="flex flex-col gap-4">
          <p className="text-sm font-semibold leading-relaxed" style={{ color: "var(--foreground)" }}>
            {briefing.headline}
          </p>

          {briefing.tips?.length > 0 && (
            <ul className="flex flex-col gap-2">
              {briefing.tips.map((tip, i) => (
                <li key={i} className="flex items-start gap-2 text-xs leading-relaxed" style={{ color: "var(--muted)" }}>
                  <FiTrendingUp size={12} className="mt-0.5 shrink-0" style={{ color: "var(--accent)" }} />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          )}

          {briefing.companies?.length > 0 && (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {briefing.companies.map((c) => (
                <div key={c.name} className="rounded-xl p-3" style={{ background: "var(--background)", border: "1px solid var(--card-border)" }}>
                  <p className="mb-1 text-xs font-bold" style={{ color: "var(--accent)" }}>
                    {c.name}
                  </p>
                  {c.headsUp && <p className="mb-1.5 text-[11px] leading-relaxed" style={{ color: "var(--foreground)" }}>{c.headsUp}</p>}
                  {c.whatToReview && <p className="text-[10px] leading-relaxed" style={{ color: "var(--muted)" }}>📖 Review: {c.whatToReview}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
