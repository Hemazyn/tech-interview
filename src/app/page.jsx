"use client"
import { Form, Header, Reveal } from "@/components/index"
import Link from "next/link"
import { FiTarget, FiTrendingUp, FiAward, FiCrosshair, FiMessageSquare, FiFileText, FiArrowRight, FiUploadCloud, FiZap, FiMic, FiShield } from "react-icons/fi"

/* Entrance heading shared by every landing-page section. */
const SectionHeading = ({ kicker, title, sub }) => (
  <div className="mb-7 flex flex-col items-center gap-2 text-center">
    <span className="rounded-full px-3 py-1 text-[10px] font-bold tracking-widest whitespace-nowrap uppercase" style={{ background: "var(--accent-light)", color: "var(--accent)", border: "1px solid var(--accent)" }}>
      {kicker}
    </span>
    <h2 className="text-2xl font-black tracking-tight sm:text-3xl" style={{ color: "var(--foreground)" }}>
      {title}
    </h2>
    {sub && <p className="max-w-xl text-sm leading-relaxed" style={{ color: "var(--muted)" }}>{sub}</p>}
  </div>
)

const features = [
  {
    icon: <FiTarget size={20} />,
    title: "Role-Specific Questions",
    desc: "AI-crafted questions for your exact role, field, and experience — with scoring, timer, and explanations",
    color: "text-teal-500",
    bg: "bg-teal-500/10",
  },
  {
    icon: <FiCrosshair size={20} />,
    title: "Job Match Analyzer",
    desc: "Paste any job description and see your real success rate against your resume — strengths, gaps, and a verdict",
    color: "text-blue-500",
    bg: "bg-blue-500/10",
    href: "/match",
  },
  {
    icon: <FiMessageSquare size={20} />,
    title: "AI Mock Interview",
    desc: "A senior interviewer drills you live with follow-ups and scored feedback in five different styles",
    color: "text-violet-500",
    bg: "bg-violet-500/10",
    href: "/interview",
  },
  {
    icon: <FiFileText size={20} />,
    title: "Tailored Resume & CV",
    desc: "Get a role-optimized resume plus a full CV with cover letter — both exportable as PDF or DOCX",
    color: "text-rose-500",
    bg: "bg-rose-500/10",
    href: "/match",
  },
  {
    icon: <FiTrendingUp size={20} />,
    title: "Smart Weekly Plan",
    desc: "Prepio studies your dashboard stats and builds a 7-day study schedule targeting your weakest areas",
    color: "text-amber-500",
    bg: "bg-amber-500/10",
  },
  {
    icon: <FiAward size={20} />,
    title: "Company Focus",
    desc: "Target Meta, Google, OpenAI & co. — questions and daily heads-ups tuned to their interview culture",
    color: "text-emerald-500",
    bg: "bg-emerald-500/10",
  },
]

const steps = [
  {
    icon: <FiUploadCloud size={18} />,
    title: "1 · Add your resume",
    desc: "Upload a PDF/DOCX or paste it — Prepio structures it and stores it privately on your device.",
  },
  {
    icon: <FiCrosshair size={18} />,
    title: "2 · Paste a job",
    desc: "Copy any job description from LinkedIn, a career page, or anywhere else.",
  },
  {
    icon: <FiZap size={18} />,
    title: "3 · Get your match",
    desc: "Instant success-rate score, gaps to close, intense interview questions, and a rewritten CV.",
  },
]

export default function Home() {
  return (
    <div className="bg-grid page-shell">
      <Header />

      <main className="page-container flex min-h-screen flex-col items-center justify-center gap-10 py-10 sm:py-14">
        {/* Hero — split layout with a live product preview */}
        <div className="animate-fadeInUp grid w-full grid-cols-1 items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]">
          {/* Copy */}
          <div className="flex flex-col items-start gap-5 text-left">
            <div
              className="flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold tracking-wide uppercase"
              style={{
                background: "var(--accent-light)",
                color: "var(--accent)",
                border: "1px solid var(--accent)",
              }}
            >
              <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-current" />
              AI Interview Copilot
            </div>

            <h1 className="text-4xl leading-[1.08] font-black tracking-tight sm:text-5xl lg:text-6xl" style={{ color: "var(--foreground)" }}>
              Ace your next <span className="gradient-text">tech interview</span> with confidence
            </h1>

            <p className="max-w-xl text-base leading-relaxed sm:text-lg" style={{ color: "var(--muted)" }}>
              Paste any job description and get your real match score, an intense interview drill, and a tailored resume + cover letter — all exportable as PDF or DOCX.
            </p>

            {/* CTAs */}
            <div className="mt-2 flex flex-col gap-3 sm:flex-row">
              <Link href="/match" className="btn-gradient group flex items-center justify-center gap-2 rounded-xl px-7 py-3.5 text-sm font-bold">
                <FiCrosshair size={16} /> Analyze a Job
                <FiArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                href="/interview"
                className="flex items-center justify-center gap-2 rounded-xl px-7 py-3.5 text-sm font-bold transition-all hover:scale-105"
                style={{ background: "var(--card)", border: "1px solid var(--card-border)", color: "var(--foreground)" }}
              >
                <FiMessageSquare size={15} /> Mock Interview
              </Link>
            </div>

            {/* Trust strip */}
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-semibold" style={{ color: "var(--muted)" }}>
              {[
                { icon: <FiZap size={13} />, text: "15+ questions per session" },
                { icon: <FiMessageSquare size={13} />, text: "5 interviewer styles" },
                { icon: <FiFileText size={13} />, text: "PDF & DOCX exports" },
                { icon: <FiShield size={13} />, text: "Works offline" },
              ].map(({ icon, text }) => (
                <span key={text} className="flex items-center gap-1.5">
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg" style={{ background: "var(--accent-light)", color: "var(--accent)" }}>
                    {icon}
                  </span>
                  {text}
                </span>
              ))}
            </div>
          </div>

          {/* Product preview */}
          <div className="relative mx-auto mb-10 w-full max-w-md lg:mb-0 lg:max-w-none">
            {/* Blobs are clipped to this container so their blur can never
                spill past the screen edge on narrow phones. */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
              <div className="hero-blob top-4 left-0 h-48 w-48" style={{ background: "var(--accent)" }} />
              <div className="hero-blob right-0 bottom-4 h-56 w-56" style={{ background: "#8b5cf6" }} />
            </div>

            {/* Match card */}
            <div className="animate-float relative z-10 rounded-2xl p-5 shadow-2xl" style={{ background: "var(--card)", border: "1px solid var(--card-border)" }}>
              <div className="mb-4 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[10px] font-bold tracking-wider uppercase" style={{ color: "var(--muted)" }}>
                  <FiCrosshair size={11} style={{ color: "var(--accent)" }} /> Job Match Analyzer
                </span>
                <span className="flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-bold" style={{ background: "rgba(34,197,94,0.12)", color: "#22c55e" }}>
                  <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-current" /> Live
                </span>
              </div>
              <div className="flex items-center gap-4">
                <svg width="92" height="92" viewBox="0 0 120 120" className="shrink-0">
                  <circle cx="60" cy="60" r="52" fill="none" stroke="var(--card-border)" strokeWidth="10" />
                  <circle cx="60" cy="60" r="52" fill="none" stroke="#22c55e" strokeWidth="10" strokeLinecap="round" strokeDasharray="326.7" strokeDashoffset="52.3" transform="rotate(-90 60 60)" />
                  <text x="60" y="57" textAnchor="middle" fontSize="24" fontWeight="900" fill="#22c55e">
                    84%
                  </text>
                  <text x="60" y="74" textAnchor="middle" fontSize="8" fill="var(--muted)">
                    Match
                  </text>
                </svg>
                <div className="flex flex-col gap-1.5">
                  <p className="text-sm font-black" style={{ color: "var(--foreground)" }}>
                    Senior Frontend Engineer
                  </p>
                  <span className="w-fit rounded-full px-2.5 py-0.5 text-[10px] font-bold" style={{ background: "rgba(34,197,94,0.12)", color: "#22c55e", border: "1px solid rgba(34,197,94,0.3)" }}>
                    Strong fit — apply
                  </span>
                  <div className="mt-0.5 flex flex-wrap gap-1">
                    {["React", "Next.js", "Performance"].map((s) => (
                      <span key={s} className="rounded-full px-2 py-0.5 text-[9px] font-bold" style={{ background: "var(--accent-light)", color: "var(--accent)" }}>
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Interview bubble */}
            <div className="animate-float-delay absolute -bottom-8 -left-1 z-20 w-60 rounded-2xl p-4 shadow-2xl sm:-left-4" style={{ background: "var(--card)", border: "1px solid var(--card-border)" }}>
              <div className="mb-2 flex items-center gap-1.5 text-[10px] font-bold tracking-wider uppercase" style={{ color: "var(--muted)" }}>
                <FiMessageSquare size={11} style={{ color: "#8b5cf6" }} /> Mock Interview
              </div>
              <p className="text-xs leading-relaxed font-semibold" style={{ color: "var(--foreground)" }}>
                &ldquo;How would you debug a 2.4s LCP?&rdquo;
              </p>
              <div className="mt-2 flex items-center gap-1.5 text-[10px] font-bold" style={{ color: "var(--accent)" }}>
                <FiMic size={11} /> Answer with text or voice
              </div>
            </div>

            {/* Floating chips */}
            <div className="animate-float absolute -top-4 right-0 z-20 flex flex-col gap-2 sm:-right-2">
              {["PDF ✓", "DOCX ✓"].map((t) => (
                <span key={t} className="rounded-xl px-3 py-1.5 text-[10px] font-bold shadow-lg" style={{ background: "var(--card)", border: "1px solid var(--card-border)", color: "var(--foreground)" }}>
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* How it works */}
        <Reveal className="flex w-full max-w-4xl flex-col items-center">
          <SectionHeading
            kicker="How it works"
            title="Three steps to interview-ready"
            sub="From your resume to a tailored match — no sign-up, no setup."
          />
          <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-3">
            {steps.map(({ icon, title, desc }, i) => (
              <Reveal key={title} delay={i * 120} className="h-full">
                <div className="flex h-full flex-col items-center gap-3 rounded-2xl p-5 text-center" style={{ background: "var(--card)", border: "1px solid var(--card-border)" }}>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ background: "var(--accent-light)", color: "var(--accent)" }}>
                    {icon}
                  </div>
                  <div>
                    <p className="mb-1 text-sm font-bold" style={{ color: "var(--foreground)" }}>{title}</p>
                    <p className="text-xs leading-relaxed" style={{ color: "var(--muted)" }}>{desc}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </Reveal>

        {/* Features */}
        <Reveal className="flex w-full max-w-5xl flex-col items-center">
          <SectionHeading
            kicker="Features"
            title="Everything you need to ace the interview"
            sub="Practice, analyze, and export — powered by AI, private by design."
          />
          <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(({ icon, title, desc, color, bg, href }, i) => {
              const Card = (
                <div
                  className="flex h-full flex-col gap-3 rounded-2xl p-5 transition-transform duration-200 hover:-translate-y-1"
                  style={{ background: "var(--card)", border: "1px solid var(--card-border)" }}
                >
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${bg} ${color}`}>{icon}</div>
                  <div>
                    <p className="mb-1 text-sm font-bold" style={{ color: "var(--foreground)" }}>{title}</p>
                    <p className="text-xs leading-relaxed" style={{ color: "var(--muted)" }}>{desc}</p>
                  </div>
                  {href && (
                    <span className="mt-auto flex items-center gap-1 text-[11px] font-bold" style={{ color: "var(--accent)" }}>
                      Try it <FiArrowRight size={11} />
                    </span>
                  )}
                </div>
              )
              return (
                <Reveal key={title} delay={(i % 3) * 120} className="h-full">
                  {href ? <Link href={href} className="block h-full">{Card}</Link> : Card}
                </Reveal>
              )
            })}
          </div>
        </Reveal>

        {/* Form */}
        <Reveal className="w-full max-w-2xl">
          <SectionHeading
            kicker="Start now"
            title="Practice your next interview"
            sub="Configure a session and get role-specific questions with scoring and explanations."
          />
          <Form />
        </Reveal>
      </main>
    </div>
  )
}
