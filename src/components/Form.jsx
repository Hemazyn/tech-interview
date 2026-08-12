"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import Notiflix from "notiflix"
import CustomSelect from "./CustomSelect"
import { companyOptions } from "@/lib/companies"
import { FiBriefcase, FiLayers, FiBarChart2, FiTag, FiZap, FiHash, FiArrowRight, FiCode, FiCpu, FiCloud, FiShield, FiCheckSquare, FiMonitor, FiStar, FiCrosshair } from "react-icons/fi"

// Notiflix touches `document` at init, so it must only run in the browser —
// this guard keeps server-side rendering from crashing on import.
if (typeof window !== "undefined") {
  Notiflix.Notify.init({
    position: "right-top",
    borderRadius: "8px",
    timeout: 3000,
    fontSize: "13px",
  })
}

const fields = [
  {
    value: "software&development",
    label: "Software Engineering & Development",
    icon: <FiCode size={12} />,
    description: "Web, mobile, backend, APIs",
  },
  {
    value: "data&AI",
    label: "Data & Artificial Intelligence",
    icon: <FiCpu size={12} />,
    description: "ML, data science, analytics",
  },
  {
    value: "cloudcomputing",
    label: "Cloud Computing & Infrastructure",
    icon: <FiCloud size={12} />,
    description: "AWS, Azure, GCP, DevOps",
  },
  {
    value: "cybersecurity",
    label: "Cybersecurity",
    icon: <FiShield size={12} />,
    description: "Security, networking, compliance",
  },
  {
    value: "QA&Testing",
    label: "Quality Assurance & Testing",
    icon: <FiCheckSquare size={12} />,
    description: "Automation, manual, performance",
  },
  {
    value: "It&technical support",
    label: "IT & Technical Support",
    icon: <FiMonitor size={12} />,
    description: "Help desk, sysadmin, hardware",
  },
  {
    value: "emerging-technologies",
    label: "Specialized & Emerging Tech",
    icon: <FiStar size={12} />,
    description: "Blockchain, AR/VR, IoT",
  },
]

const experiences = [
  { value: "intern", label: "Intern", description: "0-6 months experience" },
  { value: "junior", label: "Junior", description: "6 months - 2 years" },
  { value: "mid", label: "Mid-Level", description: "2-5 years experience" },
  { value: "senior", label: "Senior", description: "5+ years experience" },
]

const categories = [
  { value: "technical", label: "Technical", description: "Code & concepts" },
  { value: "behavioral", label: "Behavioral", description: "Soft skills & culture" },
  { value: "systemdesign", label: "System Design", description: "Architecture & scale" },
  { value: "problemsolving", label: "Problem Solving", description: "Logic & algorithms" },
]

const difficulties = [
  { value: "easy", label: "Easy" },
  { value: "medium", label: "Medium" },
  { value: "hard", label: "Hard" },
]

const difficultyColors = {
  easy: {
    active: "bg-emerald-500 text-white shadow-lg shadow-emerald-500/25",
    inactive: "hover:bg-emerald-50 dark:hover:bg-emerald-950/30",
    dot: "bg-emerald-500",
  },
  medium: {
    active: "bg-amber-500 text-white shadow-lg shadow-amber-500/25",
    inactive: "hover:bg-amber-50 dark:hover:bg-amber-950/30",
    dot: "bg-amber-500",
  },
  hard: {
    active: "bg-red-500 text-white shadow-lg shadow-red-500/25",
    inactive: "hover:bg-red-50 dark:hover:bg-red-950/30",
    dot: "bg-red-500",
  },
}

/* ─── Reusable label wrapper ─── */
const FieldWrapper = ({ icon, label, children, hint }) => (
  <div className="flex flex-col gap-1.5">
    <div className="flex items-center justify-between">
      <label className="flex items-center gap-1.5 text-xs font-semibold tracking-wider uppercase" style={{ color: "var(--muted)" }}>
        {icon} {label}
      </label>
      {hint && (
        <span className="text-[10px] font-medium" style={{ color: "var(--muted)" }}>
          {hint}
        </span>
      )}
    </div>
    {children}
  </div>
)

export default function Form() {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    role: "",
    field: "",
    experience: "",
    numQuestions: 15,
    category: "",
    difficulty: "",
    company: "",
  })

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const filledFields = [formData.role, formData.field, formData.experience, formData.category, formData.difficulty].filter(Boolean).length
  const totalRequired = 5
  const progress = Math.round((filledFields / totalRequired) * 100)

  const handleSubmit = async (e) => {
    e.preventDefault()
    const { role, field, experience, category, difficulty, numQuestions, company } = formData

    if (!role || !field || !experience || !category || !difficulty || !numQuestions) {
      Notiflix.Notify.failure("Please fill in all fields before continuing.")
      return
    }

    setIsSubmitting(true)
    await new Promise((r) => setTimeout(r, 500))

    const companyParam = company ? `&company=${encodeURIComponent(company)}` : ""
    router.push(`/questions?role=${encodeURIComponent(role)}&field=${encodeURIComponent(field)}&experience=${experience}&category=${category}&difficulty=${difficulty}&numQuestions=${numQuestions}${companyParam}`)
  }

  return (
    <div
      className="w-full rounded-2xl p-6 shadow-xl sm:p-8"
      style={{
        background: "var(--card)",
        border: "1px solid var(--card-border)",
      }}
    >
      {/* Header */}
      <div className="mb-6 flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-bold sm:text-2xl" style={{ color: "var(--foreground)" }}>
            Configure Your Session
          </h2>
          <p className="text-sm" style={{ color: "var(--muted)" }}>
            Customize the interview to match your target role and goals.
          </p>
        </div>

        {/* Progress Bar */}
        <div className="flex items-center gap-3">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full" style={{ background: "var(--background)" }}>
            <div
              className="h-full rounded-full transition-all duration-500 ease-out"
              style={{
                width: `${progress}%`,
                background: progress === 100 ? "linear-gradient(90deg, #22c55e, #16a34a)" : "linear-gradient(90deg, var(--accent), #3b82f6)",
              }}
            />
          </div>
          <span
            className="text-xs font-bold tabular-nums"
            style={{
              color: progress === 100 ? "var(--success, #22c55e)" : "var(--muted)",
            }}
          >
            {filledFields}/{totalRequired}
          </span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {/* Job Role */}
        <FieldWrapper icon={<FiBriefcase size={12} />} label="Job Role" hint="Required">
          <input type="text" name="role" placeholder="e.g., Frontend Developer, DevOps Engineer" value={formData.role} onChange={handleChange} className="input-field" autoComplete="off" />
        </FieldWrapper>

        {/* Technical Field */}
        <FieldWrapper icon={<FiLayers size={12} />} label="Technical Field">
          <CustomSelect name="field" value={formData.field} onChange={handleChange} options={fields} placeholder="Choose your domain..." icon={<FiLayers size={13} />} />
        </FieldWrapper>

        {/* Company Focus (optional) */}
        <FieldWrapper icon={<FiCrosshair size={12} />} label="Company Focus" hint="Optional">
          <CustomSelect name="company" value={formData.company} onChange={handleChange} options={[{ value: "", label: "No specific company", description: "Generic interview style" }, ...companyOptions]} placeholder="Target company..." icon={<FiCrosshair size={13} />} />
        </FieldWrapper>

        {/* Two columns */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {/* Experience */}
          <FieldWrapper icon={<FiBarChart2 size={12} />} label="Experience Level">
            <CustomSelect name="experience" value={formData.experience} onChange={handleChange} options={experiences} placeholder="Your level..." icon={<FiBarChart2 size={13} />} />
          </FieldWrapper>

          {/* Category */}
          <FieldWrapper icon={<FiTag size={12} />} label="Category">
            <CustomSelect name="category" value={formData.category} onChange={handleChange} options={categories} placeholder="Question type..." icon={<FiTag size={13} />} />
          </FieldWrapper>
        </div>

        {/* Number of Questions - Slider + Input */}
        <FieldWrapper icon={<FiHash size={12} />} label="Number of Questions" hint={`${formData.numQuestions} questions`}>
          <div className="flex items-center gap-4">
            <input
              type="range"
              name="numQuestions"
              min="1"
              max="50"
              value={formData.numQuestions}
              onChange={handleChange}
              className="h-2 flex-1 cursor-pointer appearance-none rounded-full outline-none"
              style={{
                background: `linear-gradient(to right, var(--accent) 0%, var(--accent) ${((formData.numQuestions - 1) / 49) * 100}%, var(--card-border) ${((formData.numQuestions - 1) / 49) * 100}%, var(--card-border) 100%)`,
              }}
            />
            <input type="number" name="numQuestions" value={formData.numQuestions} onChange={handleChange} className="input-field w-20 text-center tabular-nums" min="1" max="50" />
          </div>
          {/* Quick presets */}
          <div className="mt-1.5 flex gap-1.5">
            {[5, 10, 15, 25, 50].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setFormData({ ...formData, numQuestions: n })}
                className="rounded-md px-2.5 py-1 text-[11px] font-semibold transition-all duration-150"
                style={{
                  background: formData.numQuestions === n ? "var(--accent)" : "var(--background)",
                  color: formData.numQuestions === n ? "white" : "var(--muted)",
                  border: "1px solid var(--card-border)",
                }}
              >
                {n}
              </button>
            ))}
          </div>
        </FieldWrapper>

        {/* Difficulty — pill buttons */}
        <FieldWrapper icon={<FiZap size={12} />} label="Difficulty">
          <div className="grid grid-cols-3 gap-2">
            {difficulties.map(({ value, label }) => {
              const isActive = formData.difficulty === value
              const colors = difficultyColors[value]

              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setFormData({ ...formData, difficulty: value })}
                  className={`flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold transition-all duration-200 ${isActive ? colors.active : colors.inactive}`}
                  style={{
                    background: isActive ? undefined : "var(--background)",
                    border: isActive ? "none" : "1px solid var(--card-border)",
                    color: isActive ? undefined : "var(--muted)",
                  }}
                >
                  <span className={`h-2 w-2 rounded-full ${isActive ? "bg-white" : colors.dot}`} style={{ opacity: isActive ? 0.7 : 0.4 }} />
                  {label}
                </button>
              )
            })}
          </div>
        </FieldWrapper>

        {/* Divider */}
        <div className="h-px w-full" style={{ background: "var(--card-border)" }} />

        {/* Submit */}
        <button
          type="submit"
          disabled={isSubmitting || progress < 100}
          className="group relative mt-1 flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl py-3.5 text-sm font-bold text-white transition-all duration-300 hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-50"
          style={{
            background: isSubmitting || progress < 100 ? "var(--muted)" : "linear-gradient(135deg, var(--accent), #3b82f6)",
            boxShadow: isSubmitting || progress < 100 ? "none" : "0 4px 24px rgba(20,184,166,0.35)",
          }}
        >
          {/* Shimmer effect */}
          {!isSubmitting && progress === 100 && <span className="absolute inset-0 -translate-x-full animate-[shimmer_3s_infinite] bg-gradient-to-r from-transparent via-white/15 to-transparent" />}

          {isSubmitting ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              Generating your questions...
            </>
          ) : progress < 100 ? (
            <>Complete all fields to continue</>
          ) : (
            <>
              Generate Questions
              <FiArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-1" />
            </>
          )}
        </button>
      </form>

      {/* Shimmer keyframes */}
      <style jsx>{`
        @keyframes shimmer {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(100%);
          }
        }
      `}</style>
    </div>
  )
}
