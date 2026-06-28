"use client"
import { useSearchParams } from "next/navigation"
import { useState, useEffect, useRef } from "react"
import { fetchQuestions } from "@/utils/fetchQuestions"
import { Loading, Header } from "@/components"
import { FiClock, FiBookmark, FiEdit3, FiCheckCircle, FiXCircle, FiPlay, FiPause, FiRotateCcw, FiAlertCircle, FiArrowLeft, FiAward, FiTarget, FiEye, FiChevronDown, FiChevronUp } from "react-icons/fi"
import Link from "next/link"

import { saveSes, saveBookmark, isBookmarked } from "@/lib/storage"
import ShareModal from "@/components/ShareModal"
import KeyboardShortcutsModal from "@/components/KeyboardShortcutsModal"
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts"

/* ── Config ── */
const difficultyConfig = {
  easy: {
    label: "Easy",
    classes: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
    dark: "dark:text-emerald-400",
  },
  medium: {
    label: "Medium",
    classes: "bg-amber-500/10 text-amber-600 border-amber-500/20",
    dark: "dark:text-amber-400",
  },
  hard: {
    label: "Hard",
    classes: "bg-red-500/10 text-red-600 border-red-500/20",
    dark: "dark:text-red-400",
  },
}

/* ── Subcomponents ── */
const Badge = ({ children, className = "" }) => <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${className}`}>{children}</span>

const StatCard = ({ icon, label, value, sub, color }) => (
  <div className="flex items-center gap-3 rounded-xl p-4" style={{ background: "var(--card)", border: "1px solid var(--card-border)" }}>
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg" style={{ background: `${color}15`, color }}>
      {icon}
    </div>
    <div className="flex flex-col">
      <span className="text-xl leading-none font-black" style={{ color }}>
        {value}
      </span>
      <span className="mt-0.5 text-xs font-semibold" style={{ color: "var(--foreground)" }}>
        {label}
      </span>
      {sub && (
        <span className="text-[10px]" style={{ color: "var(--muted)" }}>
          {sub}
        </span>
      )}
    </div>
  </div>
)

/* Option letter labels */
const OPTION_LETTERS = ["A", "B", "C", "D"]

export default function QuestionsPage() {
  const searchParams = useSearchParams()
  const role = searchParams.get("role")
  const field = searchParams.get("field")
  const experience = searchParams.get("experience")
  const category = searchParams.get("category")
  const difficulty = searchParams.get("difficulty")
  const numQuestions = parseInt(searchParams.get("numQuestions"))

  /* State */
  const [questions, setQuestions] = useState([])
  const [selectedAnswers, setSelectedAnswers] = useState([])
  const [markedForReview, setMarkedForReview] = useState([])
  const [notes, setNotes] = useState([])
  const [expandedNotes, setExpandedNotes] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [timer, setTimer] = useState(0)
  const [isTimerRunning, setIsTimerRunning] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [activeTab, setActiveTab] = useState("all")
  const timerRef = useRef(null)
  const questionRefs = useRef([])

  const [showShare, setShowShare] = useState(false)
  const [showShortcuts, setShowShortcuts] = useState(false)
  const [bookmarkedIds, setBookmarkedIds] = useState({})

  /* ── Fetch Questions ── */
  useEffect(() => {
    if (!role || !field || !experience || !category || !difficulty || !numQuestions) return

    const load = async () => {
      setIsLoading(true)
      setError(null)
      setQuestions([])
      setSelectedAnswers([])
      setMarkedForReview([])
      setNotes([])
      setExpandedNotes([])
      setSubmitted(false)

      try {
        const raw = await fetchQuestions({
          role,
          field,
          experience,
          category,
          difficulty,
          numQuestions,
        })
        const parsed = typeof raw === "string" ? JSON.parse(raw) : raw

        if (parsed?.questions?.length) {
          setQuestions(parsed.questions)
          setSelectedAnswers(Array(parsed.questions.length).fill(null))
          setMarkedForReview(Array(parsed.questions.length).fill(false))
          setNotes(Array(parsed.questions.length).fill(""))
          setExpandedNotes(Array(parsed.questions.length).fill(false))
          startTimer()
        } else {
          setError("No questions generated. Try different settings.")
        }
      } catch (err) {
        setError(err.message || "Could not load questions. Please try again.")
      } finally {
        setIsLoading(false)
      }
    }

    load()
    return () => clearInterval(timerRef.current)
  }, [role, field, experience, category, difficulty, numQuestions])

  /* ── Timer ── */
  const startTimer = () => {
    if (timerRef.current) return
    setIsTimerRunning(true)
    timerRef.current = setInterval(() => setTimer((p) => p + 1), 1000)
  }

  const pauseTimer = () => {
    setIsTimerRunning(false)
    clearInterval(timerRef.current)
    timerRef.current = null
  }

  const resetTimer = () => {
    pauseTimer()
    setTimer(0)
  }

  const formatTime = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`

  /* ── Actions ── */
  const selectAnswer = (questionIndex, option) => {
    if (submitted) return
    setSelectedAnswers((prev) => {
      const updated = [...prev]
      updated[questionIndex] = option
      return updated
    })
  }

  const toggleMark = (i) =>
    setMarkedForReview((prev) => {
      const u = [...prev]
      u[i] = !u[i]
      return u
    })

  const updateNote = (i, v) =>
    setNotes((prev) => {
      const u = [...prev]
      u[i] = v
      return u
    })

  const toggleNoteExpand = (i) =>
    setExpandedNotes((prev) => {
      const u = [...prev]
      u[i] = !u[i]
      return u
    })

  const handleSubmit = () => {
    setSubmitted(true)
    pauseTimer()
    window.scrollTo({ top: 0, behavior: "smooth" })

    // Save to history
    saveSes({
      role,
      field,
      experience,
      category,
      difficulty,
      totalQuestions: questions.length,
      correct,
      incorrect,
      accuracy,
      timeTaken: timer,
    })
  }

  const handleBookmark = (question) => {
    const saved = saveBookmark(question)
    if (saved) {
      setBookmarkedIds((prev) => ({ ...prev, [question.question]: true }))
    }
  }

  useKeyboardShortcuts({
    "?": () => setShowShortcuts(true),
    escape: () => {
      setShowShare(false)
      setShowShortcuts(false)
    },
    s: () => {
      if (!submitted && answered > 0) handleSubmit()
    },
  })

  const handleRetry = () => {
    setSubmitted(false)
    setSelectedAnswers(Array(questions.length).fill(null))
    setMarkedForReview(Array(questions.length).fill(false))
    setNotes(Array(questions.length).fill(""))
    setExpandedNotes(Array(questions.length).fill(false))
    resetTimer()
    startTimer()
  }

  const scrollToQuestion = (i) => {
    questionRefs.current[i]?.scrollIntoView({ behavior: "smooth", block: "center" })
  }

  /* ── Derived Stats ── */
  const answered = selectedAnswers.filter((a) => a !== null).length
  const correct = questions.filter((q, i) => selectedAnswers[i] === q.correctAnswer).length
  const incorrect = submitted ? answered - correct : 0
  const unanswered = questions.length - answered
  const marked = markedForReview.filter(Boolean).length
  const accuracy = answered > 0 ? Math.round((correct / questions.length) * 100) : 0

  const filteredQuestions = questions
    .map((q, i) => ({ ...q, originalIndex: i }))
    .filter((q) => {
      if (activeTab === "review") return markedForReview[q.originalIndex]
      if (activeTab === "answered") return selectedAnswers[q.originalIndex] !== null
      if (activeTab === "unanswered") return selectedAnswers[q.originalIndex] === null
      return true
    })

  /* ── Get option style ── */
  const getOptionStyle = (questionIndex, option, question) => {
    const isSelected = selectedAnswers[questionIndex] === option
    const isCorrect = option === question.correctAnswer

    if (!submitted) {
      // Pre-submit: just show selected
      if (isSelected) {
        return {
          background: "var(--accent)",
          border: "2px solid var(--accent)",
          color: "white",
          transform: "scale(1.01)",
        }
      }
      return {
        background: "var(--background)",
        border: "2px solid var(--card-border)",
        color: "var(--foreground)",
      }
    }

    // Post-submit
    if (isCorrect) {
      return {
        background: "rgba(34, 197, 94, 0.1)",
        border: "2px solid #22c55e",
        color: "#16a34a",
      }
    }
    if (isSelected && !isCorrect) {
      return {
        background: "rgba(239, 68, 68, 0.1)",
        border: "2px solid #ef4444",
        color: "#dc2626",
        textDecoration: "line-through",
        opacity: 0.8,
      }
    }
    return {
      background: "var(--background)",
      border: "2px solid var(--card-border)",
      color: "var(--muted)",
      opacity: 0.5,
    }
  }

  const getOptionIcon = (questionIndex, option, question) => {
    if (!submitted) return null
    const isCorrect = option === question.correctAnswer
    const isSelected = selectedAnswers[questionIndex] === option

    if (isCorrect) return <FiCheckCircle size={16} className="text-green-500" />
    if (isSelected && !isCorrect) return <FiXCircle size={16} className="text-red-500" />
    return null
  }

  /* ── Render ── */
  return (
    <>
      <Header />
      <div className="min-h-screen w-full pt-16" style={{ background: "var(--background)" }}>
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
          {/* ── Top Bar ── */}
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-black tracking-tight sm:text-2xl" style={{ color: "var(--foreground)" }}>
                  {decodeURIComponent(role || "")}
                </h1>
                {experience && <Badge className="border border-blue-500/20 bg-blue-500/10 text-blue-600 capitalize">{experience}</Badge>}
                {difficulty && difficultyConfig[difficulty] && <Badge className={`border ${difficultyConfig[difficulty].classes} capitalize`}>{difficultyConfig[difficulty].label}</Badge>}
                {submitted && <Badge className="border border-green-500/20 bg-green-500/10 font-bold text-green-600">✓ Submitted</Badge>}
              </div>
              <p className="text-sm capitalize" style={{ color: "var(--muted)" }}>
                {field?.replace(/&/g, " & ")} · {category} · {numQuestions} Questions
              </p>
            </div>

            <Link
              href="/"
              className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors"
              style={{
                color: "var(--muted)",
                border: "1px solid var(--card-border)",
                background: "var(--card)",
              }}
            >
              <FiArrowLeft size={14} /> New Session
            </Link>
          </div>

          {/* ── Score Banner (after submit) ── */}
          {submitted && (
            <div
              className="animate-fadeInUp mb-6 overflow-hidden rounded-2xl p-6 sm:p-8"
              style={{
                background: accuracy >= 70 ? "linear-gradient(135deg, rgba(34,197,94,0.08), rgba(16,185,129,0.05))" : accuracy >= 40 ? "linear-gradient(135deg, rgba(245,158,11,0.08), rgba(251,191,36,0.05))" : "linear-gradient(135deg, rgba(239,68,68,0.08), rgba(248,113,113,0.05))",
                border: `1px solid ${accuracy >= 70 ? "#22c55e30" : accuracy >= 40 ? "#f59e0b30" : "#ef444430"}`,
              }}
            >
              <div className="flex flex-col items-center gap-6 sm:flex-row">
                {/* Score Circle */}
                <div
                  className="flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-full"
                  style={{
                    background: accuracy >= 70 ? "#22c55e15" : accuracy >= 40 ? "#f59e0b15" : "#ef444415",
                    border: `3px solid ${accuracy >= 70 ? "#22c55e" : accuracy >= 40 ? "#f59e0b" : "#ef4444"}`,
                  }}
                >
                  <span className="text-3xl leading-none font-black" style={{ color: accuracy >= 70 ? "#22c55e" : accuracy >= 40 ? "#f59e0b" : "#ef4444" }}>
                    {accuracy}%
                  </span>
                  <span className="text-[10px] font-bold uppercase" style={{ color: "var(--muted)" }}>
                    Score
                  </span>
                </div>

                {/* Details */}
                <div className="flex-1 text-center sm:text-left">
                  <h2 className="mb-1 text-2xl font-black" style={{ color: "var(--foreground)" }}>
                    {accuracy >= 90 ? "Outstanding! 🏆" : accuracy >= 70 ? "Great job! 🎉" : accuracy >= 50 ? "Good effort! 💪" : accuracy >= 30 ? "Keep practicing! 📖" : "Don't give up! 🔥"}
                  </h2>
                  <p className="text-sm" style={{ color: "var(--muted)" }}>
                    You got <strong style={{ color: "#22c55e" }}>{correct} correct</strong>, <strong style={{ color: "#ef4444" }}>{incorrect} incorrect</strong>
                    {unanswered > 0 && (
                      <>
                        , and <strong style={{ color: "var(--muted)" }}>{unanswered} unanswered</strong>
                      </>
                    )}{" "}
                    in <strong>{formatTime(timer)}</strong>
                  </p>

                  <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
                    <Link href="/" className="rounded-xl px-5 py-2 text-sm font-bold text-white" style={{ background: "var(--accent)" }}>
                      New Session
                    </Link>
                    <button
                      onClick={handleRetry}
                      className="rounded-xl px-5 py-2 text-sm font-bold"
                      style={{
                        background: "var(--background)",
                        border: "1px solid var(--card-border)",
                        color: "var(--foreground)",
                      }}
                    >
                      Retry Same Questions
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── Stats Row ── */}
          {!isLoading && !error && (
            <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <StatCard icon={<FiCheckCircle size={18} />} label="Correct" value={submitted ? correct : "—"} sub={submitted ? `${accuracy}% accuracy` : "Submit to see"} color="#22c55e" />
              <StatCard icon={<FiXCircle size={18} />} label="Incorrect" value={submitted ? incorrect : "—"} color="#ef4444" />
              <StatCard icon={<FiTarget size={18} />} label="Answered" value={`${answered}/${questions.length}`} sub={`${unanswered} remaining`} color="var(--accent)" />
              <StatCard icon={<FiBookmark size={18} />} label="Marked" value={marked} sub="for review" color="#f59e0b" />
            </div>
          )}

          {/* ── Timer Bar ── */}
          {!isLoading && !error && (
            <div
              className="mb-6 flex flex-col items-start justify-between gap-3 rounded-xl p-4 sm:flex-row sm:items-center"
              style={{
                background: "var(--card)",
                border: "1px solid var(--card-border)",
              }}
            >
              <div className="flex items-center gap-2 font-mono text-lg font-bold" style={{ color: "var(--foreground)" }}>
                <FiClock size={18} style={{ color: "var(--accent)" }} />
                {formatTime(timer)}
                {isTimerRunning && <span className="pulse-dot ml-1 h-2 w-2 rounded-full" style={{ background: "var(--accent)" }} />}
              </div>

              {/* Question Navigator */}
              <div className="flex flex-wrap gap-1.5">
                {questions.map((q, i) => {
                  const isAnswered = selectedAnswers[i] !== null
                  const isCorrectAnswer = submitted && selectedAnswers[i] === q.correctAnswer
                  const isWrong = submitted && isAnswered && selectedAnswers[i] !== q.correctAnswer
                  const isMarked = markedForReview[i]

                  return (
                    <button
                      key={i}
                      onClick={() => scrollToQuestion(i)}
                      className="relative flex h-8 w-8 items-center justify-center rounded-md text-xs font-bold transition-all duration-150 hover:scale-110"
                      style={{
                        background: isCorrectAnswer ? "#22c55e" : isWrong ? "#ef4444" : isAnswered ? "var(--accent)" : "var(--background)",
                        color: isAnswered || isCorrectAnswer || isWrong ? "white" : "var(--muted)",
                        border: `1.5px solid ${isCorrectAnswer ? "#22c55e" : isWrong ? "#ef4444" : isAnswered ? "var(--accent)" : "var(--card-border)"}`,
                      }}
                      title={`Question ${i + 1}${isMarked ? " (marked)" : ""}`}
                    >
                      {i + 1}
                      {isMarked && <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full border border-white bg-amber-400" />}
                    </button>
                  )
                })}
              </div>

              <div className="flex gap-2">
                {!submitted && (
                  <>
                    {!isTimerRunning ? (
                      <button onClick={startTimer} className="flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-sm font-medium text-white" style={{ background: "var(--accent)" }}>
                        <FiPlay size={13} /> Resume
                      </button>
                    ) : (
                      <button onClick={pauseTimer} className="flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-sm font-medium text-white" style={{ background: "#f59e0b" }}>
                        <FiPause size={13} /> Pause
                      </button>
                    )}
                    <button
                      onClick={resetTimer}
                      className="flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-sm font-medium"
                      style={{
                        background: "var(--card)",
                        border: "1px solid var(--card-border)",
                        color: "var(--muted)",
                      }}
                    >
                      <FiRotateCcw size={13} />
                    </button>
                  </>
                )}
              </div>
            </div>
          )}

          {/* ── Progress Bar ── */}
          {!isLoading && !error && !submitted && (
            <div className="mb-6">
              <div className="mb-1.5 flex justify-between text-xs font-semibold" style={{ color: "var(--muted)" }}>
                <span>Progress</span>
                <span>
                  {answered}/{questions.length} answered
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full" style={{ background: "var(--card-border)" }}>
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${(answered / questions.length) * 100}%`,
                    background: "linear-gradient(90deg, var(--accent), #3b82f6)",
                  }}
                />
              </div>
            </div>
          )}

          {/* ── Tabs ── */}
          {!isLoading && !error && (
            <div
              className="mb-5 flex gap-1 rounded-xl p-1"
              style={{
                background: "var(--card)",
                border: "1px solid var(--card-border)",
              }}
            >
              {[
                { id: "all", label: `All (${questions.length})` },
                { id: "answered", label: `Answered (${answered})` },
                { id: "unanswered", label: `Unanswered (${unanswered})` },
                { id: "review", label: `Marked (${marked})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className="flex-1 rounded-lg py-2 text-[11px] font-semibold transition-all duration-200 sm:text-sm"
                  style={{
                    background: activeTab === tab.id ? "var(--accent)" : "transparent",
                    color: activeTab === tab.id ? "white" : "var(--muted)",
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}

          {/* ── Questions ── */}
          {isLoading ? (
            <Loading message="AI is crafting your questions..." />
          ) : error ? (
            <div className="flex flex-col items-center gap-3 rounded-2xl p-10 text-center" style={{ background: "var(--card)", border: "1px solid var(--card-border)" }}>
              <FiAlertCircle size={40} style={{ color: "#ef4444" }} />
              <p className="font-bold" style={{ color: "var(--foreground)" }}>
                Something went wrong
              </p>
              <p className="text-sm" style={{ color: "var(--muted)" }}>
                {error}
              </p>
              <Link href="/" className="mt-2 rounded-lg px-5 py-2 text-sm font-semibold text-white" style={{ background: "var(--accent)" }}>
                Try Again
              </Link>
            </div>
          ) : filteredQuestions.length === 0 ? (
            <div className="rounded-2xl p-10 text-center" style={{ background: "var(--card)", border: "1px solid var(--card-border)" }}>
              <p style={{ color: "var(--muted)" }}>No questions match this filter.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {filteredQuestions.map((q) => {
                const i = q.originalIndex
                const isMarked = markedForReview[i]
                const isAnswered = selectedAnswers[i] !== null
                const isCorrectAnswer = submitted && selectedAnswers[i] === q.correctAnswer
                const isWrong = submitted && isAnswered && !isCorrectAnswer

                return (
                  <div
                    key={i}
                    ref={(el) => (questionRefs.current[i] = el)}
                    className={`overflow-hidden rounded-2xl transition-all duration-300 ${isMarked ? "ring-2 ring-amber-400/40" : ""}`}
                    style={{
                      background: "var(--card)",
                      border: `1px solid ${submitted ? (isCorrectAnswer ? "#22c55e40" : isWrong ? "#ef444440" : "var(--card-border)") : isMarked ? "#fbbf2480" : "var(--card-border)"}`,
                    }}
                  >
                    {/* ── Question Header ── */}
                    <div className="p-5 pb-2">
                      <div className="mb-3 flex items-start justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-xs font-black text-white"
                            style={{
                              background: submitted ? (isCorrectAnswer ? "#22c55e" : isWrong ? "#ef4444" : "var(--accent)") : "var(--accent)",
                            }}
                          >
                            {i + 1}
                          </span>
                          {q.category && <Badge className="border border-blue-500/20 bg-blue-500/10 text-blue-600 capitalize">{q.category}</Badge>}
                          {q.difficulty && difficultyConfig[q.difficulty?.toLowerCase()] && <Badge className={`border ${difficultyConfig[q.difficulty.toLowerCase()].classes} capitalize`}>{q.difficulty}</Badge>}
                          {submitted && isCorrectAnswer && <Badge className="border border-green-500/20 bg-green-500/10 text-green-600">✓ Correct</Badge>}
                          {submitted && isWrong && <Badge className="border border-red-500/20 bg-red-500/10 text-red-600">✗ Wrong</Badge>}
                        </div>

                        {!submitted && (
                          <button
                            onClick={() => toggleMark(i)}
                            title={isMarked ? "Unmark" : "Mark for review"}
                            className="shrink-0 rounded-full p-2 transition-all"
                            style={{
                              background: isMarked ? "#fbbf2420" : "var(--background)",
                              color: isMarked ? "#f59e0b" : "var(--muted)",
                            }}
                          >
                            <FiBookmark size={15} fill={isMarked ? "#f59e0b" : "none"} />
                          </button>
                        )}
                      </div>

                      <p className="text-sm leading-relaxed font-medium sm:text-base" style={{ color: "var(--foreground)" }}>
                        {q.question}
                      </p>
                    </div>

                    {/* ── Options ── */}
                    <div className="px-5 pb-2">
                      <div className="flex flex-col gap-2">
                        {q.options?.map((option, optIdx) => {
                          const style = getOptionStyle(i, option, q)
                          const icon = getOptionIcon(i, option, q)
                          const isSelected = selectedAnswers[i] === option

                          return (
                            <button
                              key={optIdx}
                              type="button"
                              onClick={() => selectAnswer(i, option)}
                              disabled={submitted}
                              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition-all duration-200 ${!submitted ? "cursor-pointer hover:scale-[1.01]" : "cursor-default"}`}
                              style={{
                                ...style,
                                transition: "all 0.2s ease",
                              }}
                            >
                              {/* Letter badge */}
                              <span
                                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold"
                                style={{
                                  background: isSelected && !submitted ? "rgba(255,255,255,0.25)" : submitted && option === q.correctAnswer ? "#22c55e20" : "var(--card)",
                                  color: isSelected && !submitted ? "white" : "inherit",
                                }}
                              >
                                {OPTION_LETTERS[optIdx]}
                              </span>

                              <span className="flex-1">{option}</span>

                              {icon && <span className="shrink-0">{icon}</span>}
                            </button>
                          )
                        })}
                      </div>
                    </div>

                    {/* ── Explanation (shown after submit) ── */}
                    {submitted && q.explanation && (
                      <div
                        className="mx-5 mt-1 mb-3 rounded-xl p-4"
                        style={{
                          background: isCorrectAnswer ? "rgba(34,197,94,0.06)" : "rgba(59,130,246,0.06)",
                          border: `1px solid ${isCorrectAnswer ? "#22c55e20" : "#3b82f620"}`,
                        }}
                      >
                        <div className="mb-1 flex items-center gap-1.5">
                          <FiEye size={12} style={{ color: "var(--accent)" }} />
                          <span className="text-[11px] font-bold tracking-wider uppercase" style={{ color: "var(--accent)" }}>
                            Explanation
                          </span>
                        </div>
                        <p className="text-sm leading-relaxed" style={{ color: "var(--foreground)" }}>
                          {q.explanation}
                        </p>

                        {/* Show correct answer explicitly if user got it wrong */}
                        {isWrong && (
                          <div className="mt-3 flex items-center gap-2 rounded-lg p-2.5" style={{ background: "#22c55e10", border: "1px solid #22c55e30" }}>
                            <FiCheckCircle size={14} className="shrink-0 text-green-500" />
                            <span className="text-xs font-semibold" style={{ color: "#22c55e" }}>
                              Correct answer: {q.correctAnswer}
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* ── Notes (collapsible) ── */}
                    <div className="border-t px-5 py-3" style={{ borderColor: "var(--card-border)" }}>
                      <button onClick={() => toggleNoteExpand(i)} className="flex w-full items-center justify-between text-xs font-semibold" style={{ color: "var(--muted)" }}>
                        <span className="flex items-center gap-1.5">
                          <FiEdit3 size={11} />
                          Notes
                          {notes[i] && <span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--accent)" }} />}
                        </span>
                        {expandedNotes[i] ? <FiChevronUp size={14} /> : <FiChevronDown size={14} />}
                      </button>

                      {expandedNotes[i] && <textarea value={notes[i] || ""} onChange={(e) => updateNote(i, e.target.value)} placeholder="Jot down key takeaways..." rows={2} className="input-field mt-2 resize-none text-xs" style={{ minHeight: "60px" }} />}
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* ── Submit Button ── */}
          {!isLoading && !error && questions.length > 0 && !submitted && (
            <div className="mt-8 flex flex-col gap-3">
              {/* Warning if unanswered */}
              {unanswered > 0 && (
                <p className="text-center text-xs font-medium" style={{ color: "#f59e0b" }}>
                  ⚠ You have {unanswered} unanswered question{unanswered > 1 ? "s" : ""}
                </p>
              )}
              <button
                onClick={handleSubmit}
                disabled={answered === 0}
                className="w-full rounded-xl py-3.5 text-sm font-bold text-white transition-all hover:scale-[1.005] disabled:cursor-not-allowed disabled:opacity-40"
                style={{
                  background: answered === 0 ? "var(--muted)" : "linear-gradient(135deg, #22c55e, #16a34a)",
                  boxShadow: answered === 0 ? "none" : "0 4px 24px rgba(34,197,94,0.3)",
                }}
              >
                <FiCheckCircle className="mr-2 inline-block" size={16} />
                {answered === questions.length ? "Submit All Answers" : `Submit ${answered} of ${questions.length} Answers`}
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
