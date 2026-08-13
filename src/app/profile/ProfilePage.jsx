"use client"
import { useState, useRef, useEffect } from "react"
import { Header } from "@/components"
import Link from "next/link"
import { useRouter } from "next/navigation"
import Notiflix from "notiflix"
import { parseResumeFile } from "@/utils/parseResumeFile"
import { basicParseResume } from "@/lib/basicResumeParser"
import { getResume, saveResume, clearResume, saveResumeRawText, EMPTY_RESUME } from "@/lib/resume"
import { FiUploadCloud, FiFileText, FiSave, FiTrash2, FiUser, FiBriefcase, FiBookOpen, FiFolder, FiAward, FiPlus, FiArrowRight, FiShield, FiZap, FiCheckCircle, FiX, FiCpu, FiChevronDown, FiChevronUp } from "react-icons/fi"

if (typeof window !== "undefined") {
  Notiflix.Notify.init({ position: "right-top", borderRadius: "12px", timeout: 3200, fontSize: "13px", distance: "16px" })
}

/* ── Reusable collapsible section wrapper ── */
const Section = ({ icon, title, children, hint, defaultOpen = true }) => {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="flex flex-col gap-3 rounded-2xl p-5" style={{ background: "var(--card)", border: "1px solid var(--card-border)" }}>
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="flex min-w-0 flex-1 items-center gap-2 text-left"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg" style={{ background: "var(--accent-light)", color: "var(--accent)" }}>
            {icon}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-black tracking-wide uppercase" style={{ color: "var(--foreground)" }}>
              {title}
            </span>
            {hint && <span className="block text-[10px] font-medium" style={{ color: "var(--muted)" }}>{hint}</span>}
          </span>
        </button>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Collapse section" : "Expand section"}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
          style={{ background: "var(--background)", border: "1px solid var(--card-border)", color: "var(--muted)" }}
        >
          {open ? <FiChevronUp size={14} /> : <FiChevronDown size={14} />}
        </button>
      </div>
      {open && <div className="animate-fadeInUp">{children}</div>}
    </div>
  )
}

/* ── Generic list editor for experience/education/projects/certs ── */
const ListEditor = ({ items, onChange, fields, addLabel, emptyText }) => {
  const update = (i, key, value) => {
    const next = items.map((item, idx) => (idx === i ? { ...item, [key]: value } : item))
    onChange(next)
  }
  const add = () => onChange([...items, Object.fromEntries(fields.map((f) => [f.key, ""]))])
  const remove = (i) => onChange(items.filter((_, idx) => idx !== i))

  return (
    <div className="flex flex-col gap-3">
      {items.length === 0 && <p className="text-xs" style={{ color: "var(--muted)" }}>{emptyText}</p>}
      {items.map((item, i) => (
        <div key={i} className="relative flex flex-col gap-2 rounded-xl p-4" style={{ background: "var(--background)", border: "1px solid var(--card-border)" }}>
          <div className={`grid grid-cols-1 gap-2 ${fields.length > 2 ? "sm:grid-cols-2" : "sm:grid-cols-1"}`}>
            {fields.map((f) => (
              <input
                key={f.key}
                type="text"
                value={item[f.key] || ""}
                onChange={(e) => update(i, f.key, e.target.value)}
                placeholder={f.placeholder}
                className="input-field text-xs"
              />
            ))}
          </div>
          {fields.some((f) => f.multiline) &&
            fields
              .filter((f) => f.multiline)
              .map((f) => (
                <textarea
                  key={`${f.key}-${i}`}
                  value={item[f.key] || ""}
                  onChange={(e) => update(i, f.key, e.target.value)}
                  placeholder={f.placeholder}
                  rows={3}
                  className="input-field resize-none text-xs"
                />
              ))}
          <button onClick={() => remove(i)} aria-label={`Remove ${i + 1}`} className="absolute -top-2 -right-2 rounded-full p-1.5 shadow" style={{ background: "#ef4444", color: "white" }}>
            <FiX size={10} />
          </button>
        </div>
      ))}
      <button onClick={add} className="flex items-center justify-center gap-1.5 rounded-xl border-2 border-dashed py-2.5 text-xs font-bold transition-colors" style={{ borderColor: "var(--card-border)", color: "var(--accent)" }}>
        <FiPlus size={13} /> {addLabel}
      </button>
    </div>
  )
}

/* ── Skills tag editor ── */
const SkillsEditor = ({ skills, onChange }) => {
  const [draft, setDraft] = useState("")

  const add = () => {
    const tags = draft.split(",").map((t) => t.trim()).filter(Boolean)
    if (!tags.length) return
    onChange([...new Set([...skills, ...tags])])
    setDraft("")
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-1.5">
        {skills.map((s) => (
          <span key={s} className="flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold" style={{ background: "var(--accent-light)", color: "var(--accent)", border: "1px solid var(--accent)" }}>
            {s}
            <button onClick={() => onChange(skills.filter((x) => x !== s))} aria-label={`Remove ${s}`}>
              <FiX size={11} />
            </button>
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), add())}
          placeholder="Type a skill and press Enter (comma-separated works too)"
          className="input-field flex-1 text-xs"
        />
        <button onClick={add} className="rounded-xl px-4 text-xs font-bold text-white" style={{ background: "var(--accent)" }}>
          Add
        </button>
      </div>
    </div>
  )
}

export default function ProfilePage() {
  const router = useRouter()
  const [form, setForm] = useState(EMPTY_RESUME)
  const [rawText, setRawText] = useState("")
  const [parsing, setParsing] = useState(false)
  const [parseElapsed, setParseElapsed] = useState(0)
  const [aiPolishing, setAiPolishing] = useState(false)
  const [aiElapsed, setAiElapsed] = useState(0)
  const [editing, setEditing] = useState(false)
  const fileRef = useRef(null)
  const dragCounter = useRef(0)
  const [dragging, setDragging] = useState(false)
  const parseTimerRef = useRef(null)
  const aiTimerRef = useRef(null)
  /* True while a background AI polish is in flight — guards against
     double-clicking "Structure my resume" spawning overlapping requests. */
  const polishInFlightRef = useRef(false)
  /* True once the user manually edits any field — used so a background AI
     polish never clobbers edits made while it was running. */
  const userEditedRef = useRef(false)

  /* Load browser-only data after hydration so the server-rendered HTML
     matches the client (localStorage isn't available during SSR — reading it
     in a lazy useState initializer caused a hydration mismatch on the
     character counter). */
  useEffect(() => {
    setForm(getResume() || EMPTY_RESUME)
    setRawText(localStorage.getItem("prepio_resume_raw") || "")
  }, [])

  /* Clear timers if the user navigates away mid-parse/polish. */
  useEffect(
    () => () => {
      if (parseTimerRef.current) clearInterval(parseTimerRef.current)
      if (aiTimerRef.current) clearInterval(aiTimerRef.current)
    },
    []
  )

  const startParsing = () => {
    if (parseTimerRef.current) clearInterval(parseTimerRef.current)
    setParsing(true)
    setParseElapsed(0)
    parseTimerRef.current = setInterval(() => setParseElapsed((s) => s + 1), 1000)
  }

  const stopParsing = () => {
    if (parseTimerRef.current) clearInterval(parseTimerRef.current)
    parseTimerRef.current = null
    setParsing(false)
  }

  const setField = (key, value) => {
    userEditedRef.current = true
    setForm((f) => ({ ...f, [key]: value }))
  }

  /* Apply the on-device structure instantly, then ask the server to polish it
     with AI in the background. The user can start editing immediately — the
     AI result only replaces the form if they haven't touched anything. */
  const structureAndPolish = async (text) => {
    if (polishInFlightRef.current) return
    polishInFlightRef.current = true
    userEditedRef.current = false
    setForm(basicParseResume(text))
    setEditing(true)
    Notiflix.Notify.success("Structured on your device — polishing with AI…")

    setAiPolishing(true)
    setAiElapsed(0)
    if (aiTimerRef.current) clearInterval(aiTimerRef.current)
    aiTimerRef.current = setInterval(() => setAiElapsed((s) => s + 1), 1000)
    try {
      const res = await fetch("/api/parseResume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawText: text }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to structure your resume")
      if (!userEditedRef.current) {
        setForm(data.resume)
        if (data.fallback) {
          Notiflix.Notify.info("AI polish is unavailable right now — the on-device structure below is ready to edit.")
        } else {
          Notiflix.Notify.success("AI polish complete ✨")
        }
      } else {
        Notiflix.Notify.info("AI finished while you were editing — kept your changes. Review and save when ready.")
      }
    } catch {
      Notiflix.Notify.info("AI polish unavailable right now — the on-device structure below is ready to edit.")
    } finally {
      setAiPolishing(false)
      if (aiTimerRef.current) clearInterval(aiTimerRef.current)
      aiTimerRef.current = null
      polishInFlightRef.current = false
    }
  }

  const handleFile = async (file) => {
    if (!file || parsing) return
    startParsing()
    try {
      const text = await parseResumeFile(file)
      if (!text.trim()) throw new Error("No readable text found in that file. Try pasting your resume as text instead.")
      setRawText(text)
      saveResumeRawText(text)
      await structureAndPolish(text)
    } catch (err) {
      Notiflix.Notify.failure(err.message)
    } finally {
      stopParsing()
    }
  }

  const handlePaste = async () => {
    if (rawText.trim().length < 20) {
      Notiflix.Notify.failure("Paste your resume text first.")
      return
    }
    if (parsing) return
    saveResumeRawText(rawText)
    await structureAndPolish(rawText)
  }

  const handleSave = () => {
    saveResume(form)
    if (rawText.trim()) saveResumeRawText(rawText)
    Notiflix.Notify.success("Resume saved to your browser ✅")
    // Close the page — jump straight into the job match flow.
    router.push("/match")
  }

  const handleClear = () => {
    if (!confirm("Delete your saved resume? This cannot be undone.")) return
    clearResume()
    setForm(EMPTY_RESUME)
    setRawText("")
    setEditing(false)
    Notiflix.Notify.info("Resume cleared")
  }

  return (
    <>
      <Header />
      <div className="page-shell">
        <div className="page-container">
          {/* Page header */}
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-2xl font-black tracking-tight sm:text-3xl" style={{ color: "var(--foreground)" }}>
                My Resume
              </h1>
              <p className="mt-1 text-sm" style={{ color: "var(--muted)" }}>
                Upload, paste, or edit — stored privately in your browser. Never sent anywhere except to the AI for analysis.
              </p>
            </div>
            <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
              {editing && (
                <Link href="/match" className="btn-gradient flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold whitespace-nowrap sm:flex-none" style={{ fontSize: "clamp(0.75rem, 2.8vw, 0.875rem)" }}>
                  <FiZap size={14} /> Analyze a Job <FiArrowRight size={14} />
                </Link>
              )}
              {editing && (
                <button onClick={handleClear} className="shrink-0 rounded-xl p-2.5" style={{ background: "#ef444410", color: "#ef4444", border: "1px solid #ef444430" }} title="Delete resume">
                  <FiTrash2 size={15} />
                </button>
              )}
            </div>
          </div>

          {/* Privacy note */}
          <div className="mb-6 flex items-start gap-2.5 rounded-xl p-3.5 text-xs" style={{ background: "var(--accent-light)", border: "1px solid var(--accent)", color: "var(--accent)" }}>
            <FiShield size={14} className="mt-0.5 shrink-0" />
            <span>
              <strong>Private by design:</strong> your resume lives in <strong>localStorage</strong> on this device. It is only sent to the AI when you explicitly run an analysis.
            </span>
          </div>

          {/* Background AI polish indicator */}
          {aiPolishing && (
            <div className="mb-6 flex items-center gap-2.5 rounded-xl p-3.5 text-xs font-semibold" style={{ background: "var(--accent-light)", border: "1px dashed var(--accent)", color: "var(--accent)" }}>
              <FiCpu size={14} className="shrink-0 animate-pulse" />
              <span>
                Polishing with AI… {aiElapsed}s — your structure is ready below, feel free to start editing.
              </span>
            </div>
          )}

          {!editing ? (
            <div className="flex flex-col gap-6">
              {/* Upload zone */}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDragEnter={(e) => {
                  e.preventDefault()
                  dragCounter.current++
                  setDragging(true)
                }}
                onDragLeave={() => {
                  dragCounter.current--
                  if (dragCounter.current <= 0) setDragging(false)
                }}
                onDrop={(e) => {
                  e.preventDefault()
                  dragCounter.current = 0
                  setDragging(false)
                  handleFile(e.dataTransfer.files?.[0])
                }}
                className={`flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed p-10 text-center transition-all ${parsing ? "pointer-events-none" : ""}`}
                style={{
                  borderColor: dragging ? "var(--accent)" : "var(--card-border)",
                  background: dragging ? "var(--accent-light)" : "var(--card)",
                }}
                onClick={() => fileRef.current?.click()}
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl" style={{ background: "var(--accent-light)", color: "var(--accent)" }}>
                  {parsing ? <FiCpu size={28} className="animate-pulse" /> : <FiUploadCloud size={28} />}
                </div>
                <div>
                  <p className="text-sm font-bold" style={{ color: "var(--foreground)" }}>
                    {parsing ? `Reading your file… ${parseElapsed}s` : "Drop your resume here or click to browse"}
                  </p>
                  <p className="mt-1 text-xs" style={{ color: "var(--muted)" }}>
                    {parsing
                      ? "Reading the document — structuring is instant once it's loaded."
                      : "PDF, DOCX, or TXT — Prepio reads it and structures it for you"}
                  </p>
                </div>
                <input ref={fileRef} type="file" accept=".pdf,.docx,.txt" className="hidden" onChange={(e) => handleFile(e.target.files?.[0])} />
              </div>

              {/* Or paste */}
              <div className="flex flex-col gap-3 rounded-2xl p-5" style={{ background: "var(--card)", border: "1px solid var(--card-border)" }}>
                <h3 className="flex items-center gap-2 text-sm font-black tracking-wide uppercase" style={{ color: "var(--foreground)" }}>
                  <FiFileText size={14} style={{ color: "var(--accent)" }} /> Or paste your resume text
                </h3>
                <textarea
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                  rows={8}
                  placeholder="Paste your full resume/CV here — works great as a fallback when file parsing is tricky."
                  className="input-field resize-y text-xs leading-relaxed"
                />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-[10px]" style={{ color: "var(--muted)" }}>{rawText.length} characters</span>
                  <button onClick={handlePaste} disabled={parsing} className="flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-bold text-white transition-transform hover:scale-105 disabled:opacity-60" style={{ background: "var(--accent)" }}>
                    {parsing ? `Reading… ${parseElapsed}s` : <><FiCpu size={13} /> Structure my resume</>}
                  </button>
                </div>
              </div>

              {/* Blank start */}
              <button onClick={() => setEditing(true)} className="text-xs font-bold underline-offset-4 hover:underline" style={{ color: "var(--accent)" }}>
                Start from a blank template instead →
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-6">
              {/* Personal */}
              <Section icon={<FiUser size={14} />} title="Personal Info">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {[
                    { key: "fullName", placeholder: "Full name", span: true },
                    { key: "title", placeholder: "Headline / title (e.g. Frontend Engineer)" },
                    { key: "email", placeholder: "Email" },
                    { key: "phone", placeholder: "Phone" },
                    { key: "location", placeholder: "Location" },
                    { key: "website", placeholder: "Portfolio / website" },
                    { key: "linkedin", placeholder: "LinkedIn URL" },
                    { key: "github", placeholder: "GitHub URL" },
                  ].map((f) => (
                    <input
                      key={f.key}
                      type="text"
                      value={form[f.key] || ""}
                      onChange={(e) => setField(f.key, e.target.value)}
                      placeholder={f.placeholder}
                      className={`input-field text-xs ${f.span ? "sm:col-span-2" : ""}`}
                    />
                  ))}
                </div>
              </Section>

              {/* Summary */}
              <Section icon={<FiFileText size={14} />} title="Summary">
                <textarea value={form.summary || ""} onChange={(e) => setField("summary", e.target.value)} rows={4} placeholder="2-3 sentence professional summary" className="input-field resize-y text-xs leading-relaxed" />
              </Section>

              {/* Skills */}
              <Section icon={<FiZap size={14} />} title="Skills">
                <SkillsEditor skills={form.skills || []} onChange={(v) => setField("skills", v)} />
              </Section>

              {/* Experience */}
              <Section icon={<FiBriefcase size={14} />} title="Experience" hint="Most recent first">
                <ListEditor
                  items={form.experience || []}
                  onChange={(v) => setField("experience", v)}
                  fields={[
                    { key: "role", placeholder: "Job title" },
                    { key: "company", placeholder: "Company" },
                    { key: "startDate", placeholder: "Start (e.g. 2021)" },
                    { key: "endDate", placeholder: "End (or Present)" },
                    { key: "description", placeholder: "What you did & achieved (bullet points separated by new lines)", multiline: true },
                  ]}
                  addLabel="Add experience"
                  emptyText="No experience added yet — add your roles."
                />
              </Section>

              {/* Education */}
              <Section icon={<FiBookOpen size={14} />} title="Education">
                <ListEditor
                  items={form.education || []}
                  onChange={(v) => setField("education", v)}
                  fields={[
                    { key: "school", placeholder: "School / university" },
                    { key: "degree", placeholder: "Degree (e.g. B.Sc Computer Science)" },
                    { key: "startDate", placeholder: "Start year" },
                    { key: "endDate", placeholder: "End year" },
                  ]}
                  addLabel="Add education"
                  emptyText="No education added yet."
                />
              </Section>

              {/* Projects */}
              <Section icon={<FiFolder size={14} />} title="Projects">
                <ListEditor
                  items={form.projects || []}
                  onChange={(v) => setField("projects", v)}
                  fields={[
                    { key: "name", placeholder: "Project name" },
                    { key: "tech", placeholder: "Tech stack" },
                    { key: "description", placeholder: "What it does & your role", multiline: true },
                  ]}
                  addLabel="Add project"
                  emptyText="No projects yet — they boost matches."
                />
              </Section>

              {/* Certifications */}
              <Section icon={<FiAward size={14} />} title="Certifications">
                <ListEditor
                  items={form.certifications || []}
                  onChange={(v) => setField("certifications", v)}
                  fields={[
                    { key: "name", placeholder: "Certification name" },
                    { key: "issuer", placeholder: "Issuer" },
                    { key: "year", placeholder: "Year" },
                  ]}
                  addLabel="Add certification"
                  emptyText="No certifications yet."
                />
              </Section>

              {/* Save bar */}
              <div className="sticky bottom-4 flex items-center justify-between gap-3 rounded-2xl p-4 shadow-2xl" style={{ background: "var(--card)", border: "1px solid var(--card-border)" }}>
                <p className="hidden text-[11px] sm:block" style={{ color: "var(--muted)" }}>
                  <FiCheckCircle size={12} className="mr-1 inline" style={{ color: "var(--success)" }} />
                  Saved locally in your browser
                </p>
                <div className="flex w-full gap-2 sm:w-auto">
                  <Link href="/match" className="flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold" style={{ background: "var(--background)", border: "1px solid var(--card-border)", color: "var(--foreground)" }}>
                    Skip for now
                  </Link>
                  <button onClick={handleSave} className="flex flex-1 items-center justify-center gap-1.5 rounded-xl px-6 py-2.5 text-xs font-bold text-white transition-transform hover:scale-105 sm:flex-none" style={{ background: "linear-gradient(135deg, var(--accent), #3b82f6)" }}>
                    <FiSave size={13} /> Save Resume
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
