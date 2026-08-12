"use client"
import { useState, useEffect } from "react"
import { Header, DailyBriefingCard, WeeklyPlanCard } from "@/components"
import { getSessions, getBookmarks, getStreaks, getAggregateStats, deleteSession, removeBookmark, clearSessions } from "@/lib/storage"
import Link from "next/link"
import { FiTarget, FiAward, FiClock, FiBookmark, FiTrash2, FiTrendingUp, FiTrendingDown, FiZap, FiCalendar, FiList, FiRefreshCw, FiArrowRight, FiStar, FiActivity, FiAlertCircle, FiCrosshair } from "react-icons/fi"

const SectionTitle = ({ icon, title, action }) => (
  <div className="mb-4 flex items-center justify-between">
    <h2 className="flex items-center gap-2 text-base font-black sm:text-lg" style={{ color: "var(--foreground)" }}>
      {icon} {title}
    </h2>
    {action}
  </div>
)

const EmptyState = ({ icon, message, cta }) => (
  <div className="flex flex-col items-center gap-4 rounded-2xl p-10 text-center" style={{ background: "var(--card)", border: "1px dashed var(--card-border)" }}>
    <div className="flex h-14 w-14 items-center justify-center rounded-full text-2xl" style={{ background: "var(--background)", color: "var(--muted)" }}>
      {icon}
    </div>
    <p className="text-sm font-medium" style={{ color: "var(--muted)" }}>
      {message}
    </p>
    {cta}
  </div>
)

const difficultyColors = {
  easy: "text-green-500 bg-green-500/10 border-green-500/20",
  medium: "text-amber-500 bg-amber-500/10 border-amber-500/20",
  hard: "text-red-500 bg-red-500/10 border-red-500/20",
}

export default function DashboardPage() {
  const [sessions, setSessions] = useState([])
  const [bookmarks, setBookmarks] = useState([])
  const [streaks, setStreaks] = useState(null)
  const [stats, setStats] = useState(null)
  const [activeTab, setActiveTab] = useState("overview")

  useEffect(() => {
    setSessions(getSessions())
    setBookmarks(getBookmarks())
    setStreaks(getStreaks())
    setStats(getAggregateStats())
  }, [])

  const handleDeleteSession = (id) => {
    deleteSession(id)
    setSessions(getSessions())
    setStats(getAggregateStats())
  }

  const handleRemoveBookmark = (id) => {
    removeBookmark(id)
    setBookmarks(getBookmarks())
  }

  const handleClearAll = () => {
    if (!confirm("Clear all session history? This cannot be undone.")) return
    clearSessions()
    setSessions([])
    setStats(getAggregateStats())
  }

  const tabs = [
    { id: "overview", label: "Overview", icon: <FiActivity size={15} /> },
    { id: "history", label: `History (${sessions.length})`, icon: <FiList size={15} /> },
    { id: "bookmarks", label: `Bookmarks (${bookmarks.length})`, icon: <FiBookmark size={15} /> },
  ]

  return (
    <>
      <Header />
      <div className="page-shell">
        <div className="page-container">
          {/* ── Page Header ── */}
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-2xl font-black tracking-tight sm:text-3xl" style={{ color: "var(--foreground)" }}>
                Your Dashboard
              </h1>
              <p className="mt-1 text-sm" style={{ color: "var(--muted)" }}>
                Track your progress, history, saved questions — plus your daily company heads-up and weekly practice plan.
              </p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Link href="/match" className="flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold text-white transition-transform hover:scale-105" style={{ background: "linear-gradient(135deg, #8b5cf6, var(--accent))" }}>
                <FiCrosshair size={15} /> Job Match
              </Link>
              <Link href="/" className="flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold text-white transition-transform hover:scale-105" style={{ background: "linear-gradient(135deg, var(--accent), #3b82f6)" }}>
                <FiZap size={15} /> New Session
              </Link>
            </div>
          </div>

          {/* ── Streak + Quick Stats ── */}
          <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              {
                icon: <FiZap size={20} />,
                label: "Day Streak",
                value: streaks?.currentStreak || 0,
                sub: `Best: ${streaks?.longestStreak || 0} days`,
                color: "#f59e0b",
              },
              {
                icon: <FiTarget size={20} />,
                label: "Avg Accuracy",
                value: `${stats?.avgAccuracy || 0}%`,
                sub: `${stats?.totalSessions || 0} sessions`,
                color: "var(--accent)",
              },
              {
                icon: <FiList size={20} />,
                label: "Total Questions",
                value: stats?.totalQuestions || 0,
                sub: "practised",
                color: "#3b82f6",
              },
              {
                icon: <FiCalendar size={20} />,
                label: "Sessions",
                value: stats?.totalSessions || 0,
                sub: "completed",
                color: "#8b5cf6",
              },
            ].map(({ icon, label, value, sub, color }) => (
              <div
                key={label}
                className="flex flex-col gap-2 rounded-xl p-4"
                style={{
                  background: "var(--card)",
                  border: "1px solid var(--card-border)",
                }}
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg" style={{ background: `${color}18`, color }}>
                  {icon}
                </div>
                <div>
                  <p className="text-2xl leading-none font-black" style={{ color }}>
                    {value}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold" style={{ color: "var(--foreground)" }}>
                    {label}
                  </p>
                  <p className="text-[10px]" style={{ color: "var(--muted)" }}>
                    {sub}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* ── Daily Briefing + Weekly Plan ── */}
          <div className="mb-8 grid grid-cols-1 gap-4 lg:grid-cols-2">
            <DailyBriefingCard />
            <WeeklyPlanCard />
          </div>

          {/* ── Tabs ── */}
          <div
            className="mb-6 flex gap-1 rounded-xl p-1"
            style={{
              background: "var(--card)",
              border: "1px solid var(--card-border)",
            }}
          >
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2.5 text-xs font-bold transition-all sm:text-sm"
                style={{
                  background: activeTab === tab.id ? "var(--accent)" : "transparent",
                  color: activeTab === tab.id ? "white" : "var(--muted)",
                }}
              >
                {tab.icon}
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden">{tab.id === "overview" ? "Overview" : tab.id === "history" ? "History" : "Saved"}</span>
              </button>
            ))}
          </div>

          {/* ── Overview Tab ── */}
          {activeTab === "overview" && (
            <div className="flex flex-col gap-6">
              {/* Streak Calendar */}
              <div
                className="rounded-2xl p-5"
                style={{
                  background: "var(--card)",
                  border: "1px solid var(--card-border)",
                }}
              >
                <SectionTitle icon={<FiCalendar size={16} />} title="Activity (Last 30 Days)" />
                <div className="flex flex-wrap gap-1.5">
                  {Array.from({ length: 30 }, (_, i) => {
                    const date = new Date()
                    date.setDate(date.getDate() - (29 - i))
                    const dateStr = date.toDateString()
                    const hasActivity = sessions.some((s) => new Date(s.createdAt).toDateString() === dateStr)
                    const sessionCount = sessions.filter((s) => new Date(s.createdAt).toDateString() === dateStr).length
                    const isToday = dateStr === new Date().toDateString()

                    return (
                      <div
                        key={i}
                        title={`${date.toLocaleDateString()} ${sessionCount > 0 ? `(${sessionCount} session${sessionCount > 1 ? "s" : ""})` : "(no activity)"}`}
                        className="h-7 w-7 rounded-md transition-transform hover:scale-110"
                        style={{
                          background: hasActivity ? (sessionCount >= 3 ? "var(--accent)" : sessionCount === 2 ? "rgba(20,184,166,0.6)" : "rgba(20,184,166,0.3)") : "var(--background)",
                          border: isToday ? "2px solid var(--accent)" : "1px solid var(--card-border)",
                        }}
                      />
                    )
                  })}
                </div>
                <div className="mt-3 flex items-center gap-2 text-[11px]" style={{ color: "var(--muted)" }}>
                  <span>Less</span>
                  {["rgba(20,184,166,0.15)", "rgba(20,184,166,0.35)", "rgba(20,184,166,0.6)", "var(--accent)"].map((bg, i) => (
                    <div key={i} className="h-4 w-4 rounded-sm" style={{ background: bg }} />
                  ))}
                  <span>More</span>
                </div>
              </div>

              {/* Strong vs Weak Fields */}
              {stats?.strongFields?.length > 0 && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {/* Strong */}
                  <div
                    className="rounded-2xl p-5"
                    style={{
                      background: "var(--card)",
                      border: "1px solid var(--card-border)",
                    }}
                  >
                    <SectionTitle icon={<FiTrendingUp size={16} className="text-green-500" />} title="Strongest Areas" />
                    <div className="flex flex-col gap-3">
                      {stats.strongFields.map((f) => (
                        <div key={f.field} className="flex flex-col gap-1">
                          <div className="flex justify-between text-xs font-semibold">
                            <span className="capitalize" style={{ color: "var(--foreground)" }}>
                              {f.field.replace(/&/g, " & ")}
                            </span>
                            <span style={{ color: "#22c55e" }}>{f.accuracy}%</span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full" style={{ background: "var(--background)" }}>
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${f.accuracy}%`,
                                background: "#22c55e",
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Weak */}
                  <div
                    className="rounded-2xl p-5"
                    style={{
                      background: "var(--card)",
                      border: "1px solid var(--card-border)",
                    }}
                  >
                    <SectionTitle icon={<FiTrendingDown size={16} className="text-red-500" />} title="Needs Improvement" />
                    <div className="flex flex-col gap-3">
                      {stats.weakFields.map((f) => (
                        <div key={f.field} className="flex flex-col gap-1">
                          <div className="flex justify-between text-xs font-semibold">
                            <span className="capitalize" style={{ color: "var(--foreground)" }}>
                              {f.field.replace(/&/g, " & ")}
                            </span>
                            <span style={{ color: "#ef4444" }}>{f.accuracy}%</span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full" style={{ background: "var(--background)" }}>
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${f.accuracy}%`,
                                background: "#ef4444",
                              }}
                            />
                          </div>
                          <Link href={`/?field=${f.field}`} className="mt-0.5 flex items-center gap-1 text-[10px] font-bold" style={{ color: "var(--accent)" }}>
                            Practice this <FiArrowRight size={10} />
                          </Link>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* No data yet */}
              {!stats?.totalSessions && (
                <EmptyState
                  icon="📊"
                  message="Complete your first session to see insights here."
                  cta={
                    <Link href="/" className="rounded-xl px-5 py-2.5 text-sm font-bold text-white" style={{ background: "var(--accent)" }}>
                      Start Practicing
                    </Link>
                  }
                />
              )}
            </div>
          )}

          {/* ── History Tab ── */}
          {activeTab === "history" && (
            <div className="flex flex-col gap-4">
              {sessions.length > 0 && (
                <div className="flex justify-end">
                  <button
                    onClick={handleClearAll}
                    className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
                    style={{
                      color: "#ef4444",
                      border: "1px solid #ef444430",
                      background: "#ef444410",
                    }}
                  >
                    <FiTrash2 size={12} /> Clear All
                  </button>
                </div>
              )}

              {sessions.length === 0 ? (
                <EmptyState
                  icon="📋"
                  message="No sessions yet. Complete a session to see it here."
                  cta={
                    <Link href="/" className="rounded-xl px-5 py-2.5 text-sm font-bold text-white" style={{ background: "var(--accent)" }}>
                      Start First Session
                    </Link>
                  }
                />
              ) : (
                sessions.map((s) => (
                  <div
                    key={s.id}
                    className="group overflow-hidden rounded-2xl transition-all hover:-translate-y-0.5"
                    style={{
                      background: "var(--card)",
                      border: "1px solid var(--card-border)",
                    }}
                  >
                    <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex flex-col gap-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-black" style={{ color: "var(--foreground)" }}>
                            {s.role}
                          </h3>
                          {s.difficulty && <span className={`rounded-full border px-2 py-0.5 text-[11px] font-bold capitalize ${difficultyColors[s.difficulty] || ""}`}>{s.difficulty}</span>}
                        </div>
                        <p className="text-xs capitalize" style={{ color: "var(--muted)" }}>
                          {s.field?.replace(/&/g, " & ")} · {s.category} · {s.totalQuestions} Qs ·{" "}
                          {new Date(s.createdAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </p>
                      </div>

                      <div className="flex items-center gap-4">
                        {/* Accuracy Ring */}
                        <div className="flex flex-col items-center">
                          <span
                            className="text-xl font-black"
                            style={{
                              color: s.accuracy >= 70 ? "#22c55e" : s.accuracy >= 40 ? "#f59e0b" : "#ef4444",
                            }}
                          >
                            {s.accuracy}%
                          </span>
                          <span className="text-[10px] font-semibold" style={{ color: "var(--muted)" }}>
                            accuracy
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          {/* Replay */}
                          <Link href={`/questions?role=${encodeURIComponent(s.role)}&field=${s.field}&experience=${s.experience}&category=${s.category}&difficulty=${s.difficulty}&numQuestions=${s.totalQuestions}`} className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white" style={{ background: "var(--accent)" }} title="Retry this session">
                            <FiRefreshCw size={12} /> Retry
                          </Link>

                          {/* Delete */}
                          <button
                            onClick={() => handleDeleteSession(s.id)}
                            className="rounded-lg p-2 opacity-0 transition-all group-hover:opacity-100"
                            style={{
                              color: "#ef4444",
                              background: "#ef444415",
                            }}
                            title="Delete session"
                          >
                            <FiTrash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Mini progress bar */}
                    <div className="h-1 w-full" style={{ background: "var(--card-border)" }}>
                      <div
                        className="h-full"
                        style={{
                          width: `${s.accuracy}%`,
                          background: s.accuracy >= 70 ? "#22c55e" : s.accuracy >= 40 ? "#f59e0b" : "#ef4444",
                        }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* ── Bookmarks Tab ── */}
          {activeTab === "bookmarks" && (
            <div className="flex flex-col gap-4">
              {bookmarks.length === 0 ? (
                <EmptyState
                  icon="🔖"
                  message="No bookmarked questions yet. Save questions during a session."
                  cta={
                    <Link href="/" className="rounded-xl px-5 py-2.5 text-sm font-bold text-white" style={{ background: "var(--accent)" }}>
                      Start a Session
                    </Link>
                  }
                />
              ) : (
                bookmarks.map((b) => (
                  <div
                    key={b.id}
                    className="group overflow-hidden rounded-2xl"
                    style={{
                      background: "var(--card)",
                      border: "1px solid var(--card-border)",
                    }}
                  >
                    <div className="p-5">
                      <div className="mb-3 flex items-start justify-between gap-3">
                        <div className="flex flex-wrap gap-1.5">
                          {b.category && <span className="rounded-full border border-blue-500/20 bg-blue-500/10 px-2 py-0.5 text-[11px] font-bold text-blue-600 capitalize">{b.category}</span>}
                          {b.difficulty && <span className={`rounded-full border px-2 py-0.5 text-[11px] font-bold capitalize ${difficultyColors[b.difficulty?.toLowerCase()] || ""}`}>{b.difficulty}</span>}
                        </div>

                        <button onClick={() => handleRemoveBookmark(b.id)} className="shrink-0 rounded-full p-2 opacity-0 transition-all group-hover:opacity-100" style={{ color: "#ef4444", background: "#ef444415" }} title="Remove bookmark">
                          <FiTrash2 size={14} />
                        </button>
                      </div>

                      <p className="text-sm leading-relaxed font-medium" style={{ color: "var(--foreground)" }}>
                        {b.question}
                      </p>

                      {b.correctAnswer && (
                        <div
                          className="mt-3 rounded-xl p-3"
                          style={{
                            background: "rgba(20,184,166,0.06)",
                            border: "1px solid rgba(20,184,166,0.15)",
                          }}
                        >
                          <p className="mb-0.5 text-[10px] font-bold tracking-wider uppercase" style={{ color: "var(--accent)" }}>
                            Correct Answer
                          </p>
                          <p className="text-sm" style={{ color: "var(--foreground)" }}>
                            {b.correctAnswer}
                          </p>
                        </div>
                      )}

                      <p className="mt-3 text-[11px]" style={{ color: "var(--muted)" }}>
                        Saved{" "}
                        {new Date(b.savedAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
