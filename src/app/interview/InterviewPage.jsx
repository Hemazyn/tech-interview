"use client"
import { useState, useEffect, useRef } from "react"
import { useSearchParams } from "next/navigation"
import { Header } from "@/components"
import Link from "next/link"
import Notiflix from "notiflix"
import { getResume, resumeToText } from "@/lib/resume"
import { companyOptions } from "@/lib/companies"
import CustomSelect from "@/components/CustomSelect"
import { FiSend, FiTrash2, FiMic, FiSquare, FiZap, FiUser, FiCpu, FiMessageSquare, FiCrosshair } from "react-icons/fi"

if (typeof window !== "undefined") {
  Notiflix.Notify.init({ position: "right-top", borderRadius: "12px", timeout: 3200, fontSize: "13px", distance: "16px" })
}

const styles = [
  { value: "balanced", label: "Balanced", description: "Mix of technical & behavioral" },
  { value: "technical", label: "Technical", description: "Deep-dive on concepts & code" },
  { value: "behavioral", label: "Behavioral", description: "STAR stories & culture fit" },
  { value: "stress", label: "Stress", description: "Tough senior-interviewer mode" },
  { value: "friendly", label: "Friendly", description: "Encouraging coach mode" },
]

export default function InterviewPage() {
  const searchParams = useSearchParams()
  const [role, setRole] = useState("")
  const [company, setCompany] = useState("")
  const [style, setStyle] = useState("balanced")
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState("")
  const [sending, setSending] = useState(false)
  const [started, setStarted] = useState(false)
  const [listening, setListening] = useState(false)
  const scrollRef = useRef(null)
  const textRef = useRef(null)
  const recognitionRef = useRef(null)

  // Read query params (role/company come from Job Match "mock interview" links)
  useEffect(() => {
    const r = searchParams.get("role")
    const c = searchParams.get("company")
    if (r) setRole(r)
    if (c) setCompany(c)
  }, [searchParams])

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, sending])

  /* Auto-grow the answer box as the text (or transcript) grows. */
  const autoGrow = () => {
    const el = textRef.current
    if (!el) return
    el.style.height = "auto"
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`
  }

  useEffect(() => {
    autoGrow()
  }, [input])

  /* Stop any in-flight voice recognition when leaving the page. */
  useEffect(() => {
    return () => {
      recognitionRef.current?.stop()
      recognitionRef.current = null
    }
  }, [])

  /* Voice notes → text via the browser's Web Speech API (no recording stored). */
  const toggleVoice = () => {
    if (typeof window === "undefined") return
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      Notiflix.Notify.failure("Voice input isn't supported in this browser — try Chrome or Edge.")
      return
    }
    if (listening) {
      recognitionRef.current?.stop()
      return
    }
    try {
      const rec = new SpeechRecognition()
      rec.lang = "en-US"
      rec.interimResults = false
      rec.maxAlternatives = 1
      rec.onresult = (e) => {
        const transcript = Array.from(e.results)
          .map((r) => r[0].transcript)
          .join(" ")
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript))
      }
      rec.onend = () => setListening(false)
      rec.onerror = () => setListening(false)
      recognitionRef.current = rec
      rec.start()
      setListening(true)
      Notiflix.Notify.info("🎙 Listening — speak your answer now.")
    } catch {
      setListening(false)
      Notiflix.Notify.failure("Couldn't start the microphone — check browser permissions.")
    }
  }

  const resumeContext = () => {
    const resume = getResume()
    if (!resume) return ""
    return resumeToText(resume).slice(0, 3000)
  }

  const startInterview = async (quickRole) => {
    const finalRole = role || quickRole
    if (!finalRole) {
      Notiflix.Notify.failure("Tell me which role you're interviewing for.")
      return
    }
    setStarted(true)
    setSending(true)
    setMessages([])
    try {
      const context = { role: finalRole, company: company || undefined, style, resumeSummary: resumeContext() }
      const res = await fetch("/api/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [{ role: "user", content: "Please start the interview. Ask me the first question." }], context }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to start the interview")
      setMessages([{ role: "assistant", content: data.reply }])
    } catch (err) {
      setStarted(false)
      Notiflix.Notify.failure(err.message)
    } finally {
      setSending(false)
    }
  }

  const send = async () => {
    const text = input.trim()
    if (!text || sending) return
    const next = [...messages, { role: "user", content: text }]
    setMessages(next)
    setInput("")
    setSending(true)
    try {
      const context = { role, company: company || undefined, style, resumeSummary: resumeContext() }
      const res = await fetch("/api/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next, context }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Interviewer went quiet — try again.")
      setMessages([...next, { role: "assistant", content: data.reply }])
    } catch (err) {
      Notiflix.Notify.failure(err.message)
      setMessages(next)
    } finally {
      setSending(false)
    }
  }

  const reset = () => {
    setMessages([])
    setStarted(false)
  }

  return (
    <>
      <Header />
      <div className="page-shell">
        <div className="page-container">
          {/* Header */}
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-2xl font-black tracking-tight sm:text-3xl" style={{ color: "var(--foreground)" }}>
                AI Mock Interview
              </h1>
              <p className="mt-1 text-sm" style={{ color: "var(--muted)" }}>
                A senior interviewer drills you live — answers, feedback, scoring, and follow-ups. No recordings, no judgment.
              </p>
            </div>
            {started && (
              <button onClick={reset} className="flex items-center gap-1.5 self-start rounded-xl px-4 py-2 text-xs font-bold" style={{ color: "#ef4444", background: "#ef444410", border: "1px solid #ef444430" }}>
                <FiTrash2 size={13} /> End & clear
              </button>
            )}
          </div>

          {/* Setup */}
          {!started && (
            <div className="animate-fadeInUp flex flex-col gap-4 rounded-2xl p-5 sm:p-6" style={{ background: "var(--card)", border: "1px solid var(--card-border)" }}>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label className="flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase" style={{ color: "var(--muted)" }}>
                    <FiCrosshair size={12} /> Target Role
                  </label>
                  <input type="text" value={role} onChange={(e) => setRole(e.target.value)} placeholder="e.g., Senior Frontend Engineer" className="input-field" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase" style={{ color: "var(--muted)" }}>
                    <FiCpu size={12} /> Company (optional)
                  </label>
                  <CustomSelect name="company" value={company} onChange={(e) => setCompany(e.target.value)} options={[{ value: "", label: "No specific company" }, ...companyOptions]} placeholder="Target company..." icon={<FiCpu size={13} />} />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase" style={{ color: "var(--muted)" }}>
                  <FiZap size={12} /> Interviewer Style
                </label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                  {styles.map((s) => (
                    <button
                      key={s.value}
                      onClick={() => setStyle(s.value)}
                      className="rounded-xl py-2.5 text-xs font-bold transition-all"
                      style={{
                        background: style === s.value ? "var(--accent)" : "var(--background)",
                        color: style === s.value ? "white" : "var(--muted)",
                        border: `1px solid ${style === s.value ? "var(--accent)" : "var(--card-border)"}`,
                      }}
                      title={s.description}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={() => startInterview()}
                className="group flex items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-bold text-white transition-all hover:scale-[1.01]"
                style={{ background: "linear-gradient(135deg, #8b5cf6, var(--accent))", boxShadow: "0 4px 24px rgba(139,92,246,0.3)" }}
              >
                <FiMic size={16} /> Start the interview
              </button>

              <div className="flex flex-wrap items-center justify-center gap-2">
                <span className="text-[11px]" style={{ color: "var(--muted)" }}>Quick start:</span>
                {["Frontend Engineer", "Backend Engineer", "DevOps Engineer", "Data Scientist"].map((r) => (
                  <button key={r} onClick={() => startInterview(r)} className="rounded-full px-3 py-1 text-[11px] font-bold transition-colors" style={{ background: "var(--background)", border: "1px solid var(--card-border)", color: "var(--accent)" }}>
                    {r}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Chat */}
          {started && (
            <div className="flex flex-col overflow-hidden rounded-2xl" style={{ background: "var(--card)", border: "1px solid var(--card-border)" }}>
              {/* Interviewer strip */}
              <div className="flex items-center gap-3 border-b p-4" style={{ borderColor: "var(--card-border)" }}>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-teal-500">
                  <FiMessageSquare size={18} className="text-white" />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-bold" style={{ color: "var(--foreground)" }}>
                    Interviewer {company && `· ${company}`}
                  </span>
                  <span className="text-[11px]" style={{ color: "var(--muted)" }}>
                    {role} · {styles.find((s) => s.value === style)?.label} mode
                  </span>
                </div>
              </div>

              {/* Messages */}
              <div className="flex max-h-[55vh] min-h-[320px] flex-col gap-3 overflow-y-auto p-4" style={{ background: "var(--background)" }}>
                {messages.map((m, i) => (
                  <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                    <div
                      className="max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap"
                      style={
                        m.role === "user"
                          ? { background: "linear-gradient(135deg, var(--accent), #3b82f6)", color: "white", borderBottomRightRadius: "6px" }
                          : { background: "var(--card)", border: "1px solid var(--card-border)", color: "var(--foreground)", borderBottomLeftRadius: "6px" }
                      }
                    >
                      {m.content}
                    </div>
                  </div>
                ))}
                {sending && (
                  <div className="flex justify-start">
                    <div className="flex items-center gap-1.5 rounded-2xl px-4 py-3" style={{ background: "var(--card)", border: "1px solid var(--card-border)" }}>
                      {[0, 1, 2].map((i) => (
                        <span key={i} className="h-1.5 w-1.5 animate-bounce rounded-full" style={{ background: "var(--muted)", animationDelay: `${i * 0.15}s` }} />
                      ))}
                    </div>
                  </div>
                )}
                <div ref={scrollRef} />
              </div>

              {/* Input — auto-growing textarea + voice notes */}
              <div className="flex items-end gap-2 border-t p-3" style={{ borderColor: "var(--card-border)" }}>
                <textarea
                  ref={textRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault()
                      send()
                    }
                  }}
                  rows={1}
                  placeholder="Type your answer — Enter to send, Shift+Enter for a new line…"
                  className="input-field flex-1 resize-none text-sm"
                  style={{ minHeight: "44px", maxHeight: "200px", lineHeight: "1.5" }}
                  aria-label="Your answer"
                />
                <button
                  onClick={toggleVoice}
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-all ${listening ? "animate-pulse" : "hover:scale-105"}`}
                  style={{
                    background: listening ? "#ef4444" : "var(--background)",
                    border: `1px solid ${listening ? "#ef4444" : "var(--card-border)"}`,
                    color: listening ? "white" : "var(--muted)",
                  }}
                  title={listening ? "Stop recording" : "Answer with your voice"}
                  aria-label={listening ? "Stop voice recording" : "Start voice recording"}
                >
                  {listening ? <FiSquare size={14} /> : <FiMic size={16} />}
                </button>
                <button onClick={send} disabled={sending || !input.trim()} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white transition-all hover:scale-105 disabled:opacity-40" style={{ background: "var(--accent)" }} aria-label="Send answer">
                  <FiSend size={16} />
                </button>
              </div>
              {listening && (
                <p className="flex items-center gap-1.5 border-t px-4 py-2 text-[11px] font-semibold" style={{ color: "#ef4444", borderColor: "var(--card-border)", background: "rgba(239,68,68,0.05)" }}>
                  <FiMic size={12} /> Listening… speak your answer, then tap stop. Voice is transcribed on-device and sent as text — nothing is recorded or stored.
                </p>
              )}
            </div>
          )}

          {/* Footer note */}
          <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-[11px]" style={{ color: "var(--muted)" }}>
            <FiUser size={11} /> Your answers are used for this session only — nothing is stored.
            <Link href="/match" className="font-bold underline-offset-2 hover:underline" style={{ color: "var(--accent)" }}>
              Try the Job Match analyzer
            </Link>
          </p>
        </div>
      </div>
    </>
  )
}
