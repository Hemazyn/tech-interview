"use client"
import { useState } from "react"
import { getAggregateStats, getPreferences } from "@/lib/storage"
import Notiflix from "notiflix"
import { FiCalendar, FiRefreshCw, FiZap, FiAlertCircle, FiCheckCircle } from "react-icons/fi"

if (typeof window !== "undefined") {
  Notiflix.Notify.init({ position: "right-top", borderRadius: "12px", timeout: 3200, fontSize: "13px", distance: "16px" })
}

const PLAN_KEY = "prepio_weekly_plan"

export default function WeeklyPlanCard() {
  const [plan, setPlan] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const generate = async () => {
    const stats = getAggregateStats()
    const prefs = getPreferences()
    setLoading(true)
    setError(null)
    try {
      const res = await fetch("/api/practicePlan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          weakFields: (stats.weakFields || []).map((f) => f.field),
          strengths: (stats.strongFields || []).map((f) => f.field),
          stats: { avgAccuracy: stats.avgAccuracy, totalQuestions: stats.totalQuestions },
          preferences: { defaultDifficulty: prefs.defaultDifficulty },
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to generate plan")
      setPlan(data.plan)
      localStorage.setItem(PLAN_KEY, JSON.stringify({ generatedAt: new Date().toISOString(), plan: data.plan }))
      Notiflix.Notify.success("Your week is planned 🎯")
    } catch (err) {
      setError(err.message)
      Notiflix.Notify.failure(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-4 rounded-2xl p-5" style={{ background: "var(--card)", border: "1px solid var(--card-border)" }}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-base font-black sm:text-lg" style={{ color: "var(--foreground)" }}>
          <FiCalendar size={18} style={{ color: "#8b5cf6" }} /> Weekly Practice Plan
        </h2>
        <button
          onClick={generate}
          disabled={loading}
          className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition-transform hover:scale-105 disabled:opacity-60"
          style={{ background: "linear-gradient(135deg, #8b5cf6, var(--accent))" }}
        >
          {loading ? <FiRefreshCw size={12} className="animate-spin" /> : plan ? <FiRefreshCw size={12} /> : <FiZap size={12} />}
          {plan ? "Regenerate" : "Plan my week"}
        </button>
      </div>

      <p className="text-xs leading-relaxed" style={{ color: "var(--muted)" }}>
        Prepio studies your dashboard stats — weakest areas first, strongest for momentum — and builds a realistic 7-day study schedule.
      </p>

      {!loading && error && (
        <div className="flex items-start gap-2 rounded-xl p-3 text-xs" style={{ background: "#ef444410", border: "1px solid #ef444430", color: "#ef4444" }}>
          <FiAlertCircle size={14} className="mt-0.5 shrink-0" /> {error}
        </div>
      )}

      {loading && (
        <div className="flex items-center gap-2 py-4 text-sm" style={{ color: "var(--muted)" }}>
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" /> Designing your week...
        </div>
      )}

      {!loading && plan && (
        <div className="flex flex-col gap-3">
          {plan.strategy && <p className="text-sm leading-relaxed font-semibold" style={{ color: "var(--foreground)" }}>{plan.strategy}</p>}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {plan.days.map((d, i) => (
              <div key={d.day || i} className="rounded-xl p-3" style={{ background: "var(--background)", border: "1px solid var(--card-border)" }}>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <p className="text-xs font-bold" style={{ color: "var(--accent)" }}>
                    {d.day}
                  </p>
                  {d.duration && (
                    <span className="rounded-full px-2 py-0.5 text-[10px] font-bold" style={{ background: "var(--accent-light)", color: "var(--accent)" }}>
                      {d.duration}
                    </span>
                  )}
                </div>
                <p className="mb-1.5 text-[11px] font-semibold" style={{ color: "var(--foreground)" }}>
                  {d.focus}
                </p>
                <ul className="flex flex-col gap-1">
                  {(d.tasks || []).map((t, j) => (
                    <li key={j} className="flex items-start gap-1.5 text-[11px] leading-relaxed" style={{ color: "var(--muted)" }}>
                      <FiCheckCircle size={11} className="mt-0.5 shrink-0" style={{ color: "var(--success)" }} />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
