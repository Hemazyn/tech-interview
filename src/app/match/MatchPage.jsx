"use client"
import { useState, useEffect, useMemo } from "react"
import { Header, Loading } from "@/components"
import Link from "next/link"
import Notiflix from "notiflix"
import { getResume, getResumeRawText, hasResume, EMPTY_RESUME } from "@/lib/resume"
import { getJobAnalyses, saveJobAnalysis, deleteJobAnalysis, clearJobAnalyses } from "@/lib/jobMatchHistory"
import { companyOptions, companies } from "@/lib/companies"
import CustomSelect from "@/components/CustomSelect"
import {
  FiCrosshair, FiTrendingUp, FiAlertTriangle, FiChevronDown, FiChevronUp, FiDownload, FiFileText,
  FiSave, FiTrash2, FiArrowRight, FiMessageSquare, FiCheckCircle, FiXCircle, FiList, FiLayers, FiCopy, FiUser, FiBriefcase,
} from "react-icons/fi"

if (typeof window !== "undefined") {
  Notiflix.Notify.init({ position: "right-top", borderRadius: "12px", timeout: 3200, fontSize: "13px", distance: "16px" })
}

const SAMPLE_JD = `Senior Frontend Engineer — Acme Platform
We're looking for a Senior Frontend Engineer to own our design system and deliver buttery-fast web experiences used by millions. You'll work in a cross-functional team with designers and backend engineers, mentor junior developers, and drive performance and accessibility standards.

Requirements:
- 5+ years building production web applications with React
- Expert-level JavaScript/TypeScript and modern CSS (Tailwind preferred)
- Deep understanding of browser rendering, Core Web Vitals, and performance budgets
- Experience building and maintaining component libraries / design systems
- Strong testing culture: unit + integration + e2e
- Experience with Next.js and server-side rendering
- Bonus: GraphQL, WebAssembly, or design tooling experience
- Excellent communication and mentoring skills`

const ScoreRing = ({ score }) => {
  const r = 52
  const c = 2 * Math.PI * r
  const offset = c - (Math.max(0, Math.min(100, score)) / 100) * c
  const color = score >= 70 ? "#22c55e" : score >= 40 ? "#f59e0b" : "#ef4444"
  return (
    <svg width="140" height="140" viewBox="0 0 120 120" className="shrink-0">
      <circle cx="60" cy="60" r={r} fill="none" stroke="var(--card-border)" strokeWidth="10" />
      <circle cx="60" cy="60" r={r} fill="none" stroke={color} strokeWidth="10" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={offset} transform="rotate(-90 60 60)" style={{ transition: "stroke-dashoffset 1.2s ease" }} />
      <text x="60" y="56" textAnchor="middle" fontSize="26" fontWeight="900" fill={color}>
        {score}%
      </text>
      <text x="60" y="74" textAnchor="middle" fontSize="9" fill="var(--muted)">
        Match
      </text>
    </svg>
  )
}

const VerdictBadge = ({ score }) => {
  const config =
    score >= 80 ? { label: "Strong fit — apply with confidence", color: "#22c55e" } :
    score >= 60 ? { label: "Good fit — sharpen the gaps below", color: "#14b8a6" } :
    score >= 40 ? { label: "Partial fit — close the gaps first", color: "#f59e0b" } :
    { label: "Low fit — review the recommendations", color: "#ef4444" }
  return (
    <span className="rounded-full px-3 py-1 text-[11px] font-bold" style={{ background: `${config.color}18`, color: config.color, border: `1px solid ${config.color}40` }}>
      {config.label}
    </span>
  )
}

export default function MatchPage() {
  const [jobDescription, setJobDescription] = useState("")
  const [company, setCompany] = useState("")
  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [savedId, setSavedId] = useState(null)
  const [history, setHistory] = useState([])
  const [compareIds, setCompareIds] = useState([])
  const [openQuestion, setOpenQuestion] = useState(null)
  const [hasResumeData, setHasResumeData] = useState(false)

  useEffect(() => {
    setHasResumeData(hasResume())
    setHistory(getJobAnalyses())
  }, [])

  const handleAnalyze = async () => {
    if (jobDescription.trim().length < 40) {
      Notiflix.Notify.failure("Please paste a complete job description.")
      return
    }
    if (!hasResumeData) {
      Notiflix.Notify.failure("Add your resume in My Resume first — the analysis compares against it.")
      return
    }
    setLoading(true)
    setError(null)
    setAnalysis(null)
    setSavedId(null)
    try {
      const res = await fetch("/api/jobMatch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobDescription, company: company || undefined, resume: getResume(), rawText: getResumeRawText() }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to analyze the job")
      setAnalysis(data.analysis)
      window.scrollTo({ top: 0, behavior: "smooth" })
    } catch (err) {
      setError(err.message)
      Notiflix.Notify.failure(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = () => {
    if (!analysis) return
    const saved = saveJobAnalysis({ ...analysis, jobDescription: jobDescription.slice(0, 500) })
    setSavedId(saved.id)
    setHistory(getJobAnalyses())
    Notiflix.Notify.success("Analysis saved to history 💾")
  }

  const handleDelete = (id) => {
    deleteJobAnalysis(id)
    setHistory(getJobAnalyses())
  }

  const toggleCompare = (id) => {
    setCompareIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id].slice(-2)))
  }

  /* Shared document skeleton built from the saved resume + AI rewrites. */
  const basePayload = useMemo(() => {
    if (!analysis) return null
    const r = getResume() || EMPTY_RESUME
    const bullets = analysis.tailoredResume?.bullets || []
    const expMap = {}
    bullets.forEach((b) => {
      if (b?.original && b?.rewritten) expMap[b.original] = b.rewritten
    })
    return {
      name: r.fullName || "Your Name",
      title: analysis.jobTitle || r.title || "",
      contact: [r.email, r.phone, r.location, r.linkedin, r.github, r.website].filter(Boolean).join(" · "),
      skills: analysis.tailoredResume?.keywords?.length ? analysis.tailoredResume.keywords : r.skills || [],
      experience: (r.experience || []).map((e) => ({
        role: e.role,
        company: e.company,
        period: [e.startDate, e.endDate].filter(Boolean).join(" — "),
        points: (e.description || "")
          .split("\n")
          .map((p) => p.trim())
          .filter(Boolean)
          .map((p) => expMap[p] || p),
      })),
      education: (r.education || []).map((e) => ({ school: e.school, degree: e.degree, period: [e.startDate, e.endDate].filter(Boolean).join(" — ") })),
      projects: (r.projects || []).map((p) => ({ name: p.name, desc: p.description })),
      certifications: (r.certifications || []).map((c) => ({ name: c.name, issuer: c.issuer, year: c.year })),
    }
  }, [analysis])

  /* Tailored Resume — concise 1-pager built from tailoredResume. */
  const resumePayload = useMemo(() => {
    if (!basePayload) return null
    const r = getResume() || EMPTY_RESUME
    return {
      ...basePayload,
      summary: analysis.tailoredResume?.summary || r.summary || "",
    }
  }, [basePayload, analysis])

  /* Tailored CV — full document with career profile, cover letter & highlights. */
  const cvPayload = useMemo(() => {
    if (!basePayload) return null
    const r = getResume() || EMPTY_RESUME
    return {
      ...basePayload,
      summary: analysis.tailoredCv?.profile || analysis.tailoredResume?.summary || r.summary || "",
      coverLetter: analysis.tailoredCv?.coverLetter || "",
      highlights: analysis.tailoredCv?.highlights || [],
    }
  }, [basePayload, analysis])

  const fileBase = useMemo(() => {
    if (!analysis) return "prepio"
    const name = (getResume()?.fullName || "my").replace(/\s+/g, "-").toLowerCase()
    const role = (analysis.jobTitle || "role").replace(/[^a-z0-9]+/gi, "-").toLowerCase()
    return `${name}-${role}`
  }, [analysis])

  const handleExportResumePdf = async () => {
    if (!resumePayload) return
    const { exportResumePdf } = await import("@/lib/exportPdf")
    exportResumePdf(resumePayload, `${fileBase}-resume.pdf`)
    Notiflix.Notify.success("Tailored resume PDF downloaded 📄")
  }
  const handleExportResumeDocx = async () => {
    if (!resumePayload) return
    const { exportResumeDocx } = await import("@/lib/exportDocx")
    await exportResumeDocx(resumePayload, `${fileBase}-resume.docx`)
    Notiflix.Notify.success("Tailored resume DOCX downloaded 📄")
  }
  const handleExportCvPdf = async () => {
    if (!cvPayload) return
    const { exportCvPdf } = await import("@/lib/exportPdf")
    exportCvPdf(cvPayload, `${fileBase}-cover-letter.pdf`)
    Notiflix.Notify.success("Cover letter PDF downloaded 📄")
  }
  const handleExportCvDocx = async () => {
    if (!cvPayload) return
    const { exportCvDocx } = await import("@/lib/exportDocx")
    await exportCvDocx(cvPayload, `${fileBase}-cover-letter.docx`)
    Notiflix.Notify.success("Cover letter DOCX downloaded 📄")
  }
  const handleExportSheetPdf = async () => {
    if (!analysis) return
    const { exportStudySheetPdf } = await import("@/lib/exportPdf")
    exportStudySheetPdf({ jobTitle: analysis.jobTitle, company: analysis.company || company, questions: analysis.questions }, `${fileBase}-questions.pdf`)
  }
  const handleExportSheetDocx = async () => {
    if (!analysis) return
    const { exportStudySheetDocx } = await import("@/lib/exportDocx")
    await exportStudySheetDocx({ jobTitle: analysis.jobTitle, company: analysis.company || company, questions: analysis.questions }, `${fileBase}-questions.docx`)
  }

  const compareItems = history.filter((h) => compareIds.includes(h.id))

  return (
    <>
      <Header />
      <div className="page-shell">
        <div className="page-container">
          {/* Page header */}
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-2xl font-black tracking-tight sm:text-3xl" style={{ color: "var(--foreground)" }}>
                Job Match Analyzer
              </h1>
              <p className="mt-1 max-w-xl text-sm" style={{ color: "var(--muted)" }}>
                Paste any job description. Prepio scores your fit against your resume, builds intense interview questions, and tailors your CV for the role.
              </p>
            </div>
            <Link href="/profile" className="flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold text-white transition-transform hover:scale-105" style={{ background: "linear-gradient(135deg, var(--accent), #3b82f6)" }}>
              <FiLayers size={14} /> Edit Resume
            </Link>
          </div>

          {/* Resume warning */}
          {!hasResumeData && (
            <div className="mb-6 flex flex-col items-start gap-3 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between" style={{ background: "#f59e0b10", border: "1px solid #f59e0b40" }}>
              <div className="flex items-start gap-2.5">
                <FiAlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-500" />
                <p className="text-sm" style={{ color: "var(--foreground)" }}>
                  You haven&apos;t added your resume yet. The analysis compares every job against <strong>your</strong> profile — add it first.
                </p>
              </div>
              <Link href="/profile" className="flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white" style={{ background: "var(--accent)" }}>
                Add My Resume <FiArrowRight size={13} />
              </Link>
            </div>
          )}

          {/* Input */}
          <div className="flex flex-col gap-4 rounded-2xl p-5 sm:p-6" style={{ background: "var(--card)", border: "1px solid var(--card-border)" }}>
            <div className="flex items-center justify-between gap-3">
              <label className="flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase" style={{ color: "var(--muted)" }}>
                <FiFileText size={12} /> Job Description
              </label>
              <button onClick={() => setJobDescription(SAMPLE_JD)} className="flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors" style={{ background: "var(--background)", border: "1px solid var(--card-border)", color: "var(--accent)" }}>
                <FiCopy size={11} /> Use sample
              </button>
            </div>
            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              rows={9}
              placeholder="Paste the full job description here — responsibilities, requirements, nice-to-haves, anything..."
              className="input-field resize-y text-xs leading-relaxed"
            />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto]">
              <CustomSelect
                name="company"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                options={[{ value: "", label: "No specific company", description: "Generic analysis" }, ...companyOptions]}
                placeholder="Target company (optional)"
                icon={<FiCrosshair size={13} />}
              />
              <button
                onClick={handleAnalyze}
                disabled={loading || !hasResumeData}
                className="flex items-center justify-center gap-2 rounded-xl px-8 py-3 text-sm font-bold text-white transition-all hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-50"
                style={{ background: loading ? "var(--muted)" : "linear-gradient(135deg, var(--accent), #3b82f6)", boxShadow: loading ? "none" : "0 4px 24px rgba(20,184,166,0.3)" }}
              >
                {loading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" /> Analyzing...
                  </>
                ) : (
                  <>
                    <FiCrosshair size={15} /> Analyze Match
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Error */}
          {!loading && error && (
            <div className="mt-6 flex items-start gap-3 rounded-2xl p-5" style={{ background: "#ef444410", border: "1px solid #ef444440" }}>
              <FiXCircle size={18} className="mt-0.5 shrink-0 text-red-500" />
              <div>
                <p className="text-sm font-bold" style={{ color: "#ef4444" }}>Analysis failed</p>
                <p className="mt-0.5 text-xs" style={{ color: "var(--muted)" }}>{error}</p>
              </div>
            </div>
          )}

          {/* Loading — centered overlay */}
          {loading && <Loading message="Prepping your analysis — scoring the match, finding gaps, and drafting questions..." />}

          {/* Results */}
          {!loading && analysis && (
            <div className="animate-fadeInUp mt-8 flex flex-col gap-6">
              {/* Score banner */}
              <div className="overflow-hidden rounded-2xl p-6 sm:p-8" style={{ background: "linear-gradient(135deg, rgba(20,184,166,0.06), rgba(59,130,246,0.04))", border: "1px solid var(--card-border)" }}>
                <div className="flex flex-col items-center gap-6 sm:flex-row">
                  <ScoreRing score={analysis.matchScore} />
                  <div className="flex-1 text-center sm:text-left">
                    <div className="mb-2 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                      <h2 className="text-2xl font-black" style={{ color: "var(--foreground)" }}>
                        {analysis.jobTitle}
                      </h2>
                      {analysis.company && (
                        <span className="rounded-full px-2.5 py-0.5 text-[11px] font-bold" style={{ background: "var(--accent-light)", color: "var(--accent)" }}>
                          {analysis.company}
                        </span>
                      )}
                    </div>
                    <VerdictBadge score={analysis.matchScore} />
                    <p className="mt-3 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
                      {analysis.verdict}
                    </p>
                    <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
                      <button onClick={handleSave} className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white transition-transform hover:scale-105" style={{ background: "var(--accent)" }}>
                        <FiSave size={13} /> {savedId ? "Saved ✓" : "Save analysis"}
                      </button>
                      <Link href={`/interview?role=${encodeURIComponent(analysis.jobTitle)}&company=${encodeURIComponent(analysis.company || company)}`} className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white transition-transform hover:scale-105" style={{ background: "#8b5cf6" }}>
                        <FiMessageSquare size={13} /> Mock interview for this role
                      </Link>
                    </div>
                  </div>
                </div>
              </div>

              {/* Strengths / Gaps */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div className="rounded-2xl p-5" style={{ background: "var(--card)", border: "1px solid var(--card-border)" }}>
                  <h3 className="mb-3 flex items-center gap-2 text-sm font-black" style={{ color: "var(--foreground)" }}>
                    <FiTrendingUp size={15} className="text-green-500" /> Your Strengths
                  </h3>
                  <div className="flex flex-col gap-2.5">
                    {analysis.strengths.map((s, i) => (
                      <div key={i} className="flex items-start gap-2.5 rounded-xl p-3" style={{ background: "rgba(34,197,94,0.06)", border: "1px solid rgba(34,197,94,0.2)" }}>
                        <FiCheckCircle size={14} className="mt-0.5 shrink-0 text-green-500" />
                        <div>
                          <p className="text-xs font-bold" style={{ color: "var(--foreground)" }}>{s.title}</p>
                          <p className="mt-0.5 text-[11px] leading-relaxed" style={{ color: "var(--muted)" }}>{s.detail}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="rounded-2xl p-5" style={{ background: "var(--card)", border: "1px solid var(--card-border)" }}>
                  <h3 className="mb-3 flex items-center gap-2 text-sm font-black" style={{ color: "var(--foreground)" }}>
                    <FiAlertTriangle size={15} className="text-amber-500" /> Gaps to Close
                  </h3>
                  <div className="flex flex-col gap-2.5">
                    {analysis.gaps.map((g, i) => (
                      <div key={i} className="flex items-start gap-2.5 rounded-xl p-3" style={{ background: "rgba(245,158,11,0.06)", border: "1px solid rgba(245,158,11,0.2)" }}>
                        <FiXCircle size={14} className="mt-0.5 shrink-0 text-amber-500" />
                        <div>
                          <p className="text-xs font-bold" style={{ color: "var(--foreground)" }}>{g.title}</p>
                          <p className="mt-0.5 text-[11px] leading-relaxed" style={{ color: "var(--muted)" }}>{g.detail}</p>
                          {g.howToImprove && <p className="mt-1 text-[11px] leading-relaxed" style={{ color: "var(--accent)" }}>→ {g.howToImprove}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Tailored Resume + Tailored CV exports */}
              <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                {/* ── Tailored Resume ── */}
                <div className="rounded-2xl p-5 sm:p-6" style={{ background: "var(--card)", border: "1px solid var(--card-border)" }}>
                  <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <h3 className="flex items-center gap-2 text-base font-black" style={{ color: "var(--foreground)" }}>
                      <FiUser size={16} style={{ color: "var(--accent)" }} /> Tailored Resume
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      <button onClick={handleExportResumePdf} className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white transition-transform hover:scale-105" style={{ background: "#ef4444" }}>
                        <FiDownload size={13} /> PDF
                      </button>
                      <button onClick={handleExportResumeDocx} className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white transition-transform hover:scale-105" style={{ background: "#2563eb" }}>
                        <FiDownload size={13} /> DOCX
                      </button>
                    </div>
                  </div>
                  <p className="mb-4 text-[11px] leading-relaxed" style={{ color: "var(--muted)" }}>
                    A concise, role-optimized one-pager — rewritten summary, keyword-matched skills, and achievement bullets.
                  </p>

                  {analysis.tailoredResume?.summary && (
                    <div className="mb-4 rounded-xl p-4" style={{ background: "var(--background)", border: "1px solid var(--card-border)" }}>
                      <p className="mb-1 text-[10px] font-bold tracking-wider uppercase" style={{ color: "var(--accent)" }}>Rewritten Summary</p>
                      <p className="text-sm leading-relaxed" style={{ color: "var(--foreground)" }}>{analysis.tailoredResume.summary}</p>
                    </div>
                  )}

                  {analysis.tailoredResume?.keywords?.length > 0 && (
                    <div className="mb-4">
                      <p className="mb-2 text-[10px] font-bold tracking-wider uppercase" style={{ color: "var(--accent)" }}>Keywords to feature</p>
                      <div className="flex flex-wrap gap-1.5">
                        {analysis.tailoredResume.keywords.map((k, i) => (
                          <span key={i} className="rounded-full px-2.5 py-1 text-[11px] font-bold" style={{ background: "var(--accent-light)", color: "var(--accent)", border: "1px solid var(--accent)" }}>
                            {k}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {analysis.tailoredResume?.bullets?.length > 0 && (
                    <div className="flex flex-col gap-2.5">
                      <p className="text-[10px] font-bold tracking-wider uppercase" style={{ color: "var(--accent)" }}>Rewritten achievements</p>
                      {analysis.tailoredResume.bullets.map((b, i) => (
                        <div key={i} className="rounded-xl p-3.5" style={{ background: "var(--background)", border: "1px solid var(--card-border)" }}>
                          <p className="text-[11px] leading-relaxed line-through opacity-60" style={{ color: "var(--muted)" }}>{b.original}</p>
                          <div className="my-1.5 flex items-center gap-2">
                            <FiArrowRight size={11} style={{ color: "var(--accent)" }} />
                            <span className="h-px flex-1" style={{ background: "var(--card-border)" }} />
                          </div>
                          <p className="text-xs leading-relaxed font-semibold" style={{ color: "var(--accent)" }}>{b.rewritten}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* ── Tailored CV & Cover Letter ── */}
                <div className="rounded-2xl p-5 sm:p-6" style={{ background: "var(--card)", border: "1px solid var(--card-border)" }}>
                  <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <h3 className="flex items-center gap-2 text-base font-black" style={{ color: "var(--foreground)" }}>
                      <FiBriefcase size={16} style={{ color: "#8b5cf6" }} /> Tailored CV & Cover Letter
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      <button onClick={handleExportCvPdf} disabled={!analysis.tailoredCv?.coverLetter} className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white transition-transform hover:scale-105 disabled:cursor-not-allowed disabled:opacity-50" style={{ background: "#ef4444" }}>
                        <FiDownload size={13} /> PDF
                      </button>
                      <button onClick={handleExportCvDocx} disabled={!analysis.tailoredCv?.coverLetter} className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white transition-transform hover:scale-105 disabled:cursor-not-allowed disabled:opacity-50" style={{ background: "#2563eb" }}>
                        <FiDownload size={13} /> DOCX
                      </button>
                    </div>
                  </div>
                  <p className="mb-4 text-[11px] leading-relaxed" style={{ color: "var(--muted)" }}>
                    Review your career profile, tailored cover letter, and strongest highlights. Exports a clean, standalone cover letter — ready to send with the resume.
                  </p>

                  {!analysis.tailoredCv?.coverLetter ? (
                    <div className="rounded-xl border-2 border-dashed p-5 text-center" style={{ borderColor: "var(--card-border)" }}>
                      <p className="text-xs" style={{ color: "var(--muted)" }}>
                        Run the analysis again — the CV (with cover letter) is generated alongside your resume.
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3">
                      {analysis.tailoredCv.profile && (
                        <div className="rounded-xl p-3.5" style={{ background: "var(--background)", border: "1px solid var(--card-border)" }}>
                          <p className="mb-1 text-[10px] font-bold tracking-wider uppercase" style={{ color: "#8b5cf6" }}>Career Profile</p>
                          <p className="text-xs leading-relaxed" style={{ color: "var(--foreground)" }}>{analysis.tailoredCv.profile}</p>
                        </div>
                      )}
                      <div className="rounded-xl p-3.5" style={{ background: "var(--background)", border: "1px solid var(--card-border)" }}>
                        <p className="mb-1 text-[10px] font-bold tracking-wider uppercase" style={{ color: "#8b5cf6" }}>Cover Letter</p>
                        <p className="text-xs leading-relaxed whitespace-pre-line" style={{ color: "var(--foreground)" }}>{analysis.tailoredCv.coverLetter}</p>
                      </div>
                      {analysis.tailoredCv.highlights?.length > 0 && (
                        <div>
                          <p className="mb-1.5 text-[10px] font-bold tracking-wider uppercase" style={{ color: "#8b5cf6" }}>Career Highlights</p>
                          <ul className="flex flex-col gap-1.5">
                            {analysis.tailoredCv.highlights.map((h, i) => (
                              <li key={i} className="flex items-start gap-2 text-xs leading-relaxed" style={{ color: "var(--foreground)" }}>
                                <FiCheckCircle size={12} className="mt-0.5 shrink-0" style={{ color: "#8b5cf6" }} />
                                {h}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Questions */}
              <div className="rounded-2xl p-5 sm:p-6" style={{ background: "var(--card)", border: "1px solid var(--card-border)" }}>
                <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <h3 className="flex items-center gap-2 text-base font-black" style={{ color: "var(--foreground)" }}>
                    <FiCrosshair size={16} style={{ color: "#8b5cf6" }} /> Interview Questions to Expect
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    <button onClick={handleExportSheetPdf} className="flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-bold" style={{ background: "var(--background)", border: "1px solid var(--card-border)", color: "var(--muted)" }}>
                      <FiDownload size={11} /> Sheet PDF
                    </button>
                    <button onClick={handleExportSheetDocx} className="flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-bold" style={{ background: "var(--background)", border: "1px solid var(--card-border)", color: "var(--muted)" }}>
                      <FiDownload size={11} /> Sheet DOCX
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5">
                  {analysis.questions.map((q, i) => {
                    const open = openQuestion === i
                    return (
                      <div key={i} className="overflow-hidden rounded-xl" style={{ background: "var(--background)", border: "1px solid var(--card-border)" }}>
                        <button onClick={() => setOpenQuestion(open ? null : i)} className="flex w-full items-center gap-3 p-4 text-left transition-colors hover:opacity-90">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-black text-white" style={{ background: "linear-gradient(135deg, #8b5cf6, var(--accent))" }}>
                            {i + 1}
                          </span>
                          <div className="flex-1">
                            <p className="text-sm font-semibold leading-snug" style={{ color: "var(--foreground)" }}>{q.question}</p>
                            <div className="mt-1 flex flex-wrap gap-1.5">
                              {q.topic && <span className="rounded-full px-2 py-0.5 text-[10px] font-bold capitalize" style={{ background: "var(--accent-light)", color: "var(--accent)" }}>{q.topic}</span>}
                              {q.difficulty && (
                                <span className="rounded-full px-2 py-0.5 text-[10px] font-bold capitalize" style={{ background: q.difficulty === "hard" ? "#ef444410" : q.difficulty === "medium" ? "#f59e0b10" : "#22c55e10", color: q.difficulty === "hard" ? "#ef4444" : q.difficulty === "medium" ? "#f59e0b" : "#22c55e" }}>
                                  {q.difficulty}
                                </span>
                              )}
                            </div>
                          </div>
                          {open ? <FiChevronUp size={16} style={{ color: "var(--muted)" }} /> : <FiChevronDown size={16} style={{ color: "var(--muted)" }} />}
                        </button>
                        {open && (
                          <div className="animate-fadeInUp flex flex-col gap-3 border-t px-4 py-4" style={{ borderColor: "var(--card-border)" }}>
                            {q.why && (
                              <div>
                                <p className="mb-0.5 text-[10px] font-bold tracking-wider uppercase" style={{ color: "#8b5cf6" }}>Why they ask</p>
                                <p className="text-xs leading-relaxed" style={{ color: "var(--muted)" }}>{q.why}</p>
                              </div>
                            )}
                            {q.sampleAnswer && (
                              <div>
                                <p className="mb-0.5 text-[10px] font-bold tracking-wider uppercase" style={{ color: "var(--accent)" }}>Strong answer</p>
                                <p className="text-xs leading-relaxed" style={{ color: "var(--foreground)" }}>{q.sampleAnswer}</p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Recommendations */}
              {analysis.recommendations?.length > 0 && (
                <div className="rounded-2xl p-5" style={{ background: "var(--card)", border: "1px solid var(--card-border)" }}>
                  <h3 className="mb-3 flex items-center gap-2 text-base font-black" style={{ color: "var(--foreground)" }}>
                    <FiList size={16} style={{ color: "#3b82f6" }} /> Next Steps
                  </h3>
                  <ul className="flex flex-col gap-2">
                    {analysis.recommendations.map((r, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm leading-relaxed" style={{ color: "var(--foreground)" }}>
                        <FiCheckCircle size={14} className="mt-0.5 shrink-0" style={{ color: "#3b82f6" }} />
                        {r}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* History */}
          <div className="mt-10 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-black sm:text-lg" style={{ color: "var(--foreground)" }}>
                <FiList size={17} style={{ color: "var(--accent)" }} /> Analysis History
                {compareIds.length > 0 && <span className="text-xs font-bold" style={{ color: "#8b5cf6" }}>— comparing {compareIds.length}/2</span>}
              </h2>
              {history.length > 0 && (
                <button onClick={() => { if (confirm("Clear all job match history?")) { clearJobAnalyses(); setHistory([]); setCompareIds([]) } }} className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold" style={{ color: "#ef4444", background: "#ef444410", border: "1px solid #ef444430" }}>
                  <FiTrash2 size={12} /> Clear
                </button>
              )}
            </div>

            {history.length === 0 ? (
              <div className="rounded-2xl border-2 border-dashed p-8 text-center" style={{ borderColor: "var(--card-border)", background: "var(--card)" }}>
                <p className="text-sm" style={{ color: "var(--muted)" }}>No analyses yet. Run your first job match above — saved results appear here so you can compare roles over time.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                {history.map((h) => (
                  <div key={h.id} className="flex flex-col gap-3 rounded-2xl p-4 transition-all hover:-translate-y-0.5 sm:flex-row sm:items-center sm:justify-between" style={{ background: "var(--card)", border: "1px solid var(--card-border)" }}>
                    <button onClick={() => toggleCompare(h.id)} className="flex items-center gap-3 text-left" title="Select for compare">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2" style={{ borderColor: compareIds.includes(h.id) ? "#8b5cf6" : "var(--card-border)", background: compareIds.includes(h.id) ? "#8b5cf6" : "transparent" }}>
                        {compareIds.includes(h.id) && <FiCheckCircle size={12} className="text-white" />}
                      </span>
                      <div>
                        <p className="text-sm font-bold" style={{ color: "var(--foreground)" }}>{h.jobTitle}</p>
                        <p className="text-[11px]" style={{ color: "var(--muted)" }}>
                          {h.company && `${h.company} · `}{new Date(h.savedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                        </p>
                      </div>
                    </button>
                    <div className="flex items-center gap-3 pl-8 sm:pl-0">
                      <span className="text-lg font-black" style={{ color: h.matchScore >= 70 ? "#22c55e" : h.matchScore >= 40 ? "#f59e0b" : "#ef4444" }}>
                        {h.matchScore}%
                      </span>
                      <button onClick={() => handleDelete(h.id)} className="rounded-lg p-2" style={{ color: "#ef4444", background: "#ef444410" }} title="Delete analysis">
                        <FiTrash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Compare panel */}
            {compareItems.length === 2 && (
              <div className="animate-fadeInUp rounded-2xl p-5" style={{ background: "var(--card)", border: "1px solid #8b5cf640" }}>
                <h3 className="mb-4 flex items-center gap-2 text-sm font-black" style={{ color: "var(--foreground)" }}>
                  <FiLayers size={15} style={{ color: "#8b5cf6" }} /> Side-by-Side Comparison
                </h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {compareItems.map((item) => (
                    <div key={item.id} className="flex flex-col gap-3 rounded-xl p-4" style={{ background: "var(--background)", border: "1px solid var(--card-border)" }}>
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold" style={{ color: "var(--foreground)" }}>{item.jobTitle}</p>
                        <span className="text-lg font-black" style={{ color: item.matchScore >= 70 ? "#22c55e" : item.matchScore >= 40 ? "#f59e0b" : "#ef4444" }}>{item.matchScore}%</span>
                      </div>
                      <div>
                        <p className="mb-1 text-[10px] font-bold uppercase" style={{ color: "#22c55e" }}>Strengths</p>
                        <ul className="flex flex-col gap-1">
                          {(item.strengths || []).slice(0, 3).map((s, i) => (
                            <li key={i} className="text-[11px]" style={{ color: "var(--muted)" }}>• {s.title}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="mb-1 text-[10px] font-bold uppercase" style={{ color: "#f59e0b" }}>Gaps</p>
                        <ul className="flex flex-col gap-1">
                          {(item.gaps || []).slice(0, 3).map((g, i) => (
                            <li key={i} className="text-[11px]" style={{ color: "var(--muted)" }}>• {g.title}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
