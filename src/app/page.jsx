"use client"
import { useState, useEffect } from "react"
import { Form, Loading, Header } from "@/components/index"
import { FiZap, FiTarget, FiTrendingUp, FiAward } from "react-icons/fi"

const features = [
  {
    icon: <FiTarget size={20} />,
    title: "Role-Specific",
    desc: "Questions tailored to your exact job role and tech stack",
    color: "text-teal-500",
    bg: "bg-teal-500/10",
  },
  {
    icon: <FiTrendingUp size={20} />,
    title: "Adaptive Difficulty",
    desc: "From intern to senior — choose your challenge level",
    color: "text-blue-500",
    bg: "bg-blue-500/10",
  },
  {
    icon: <FiAward size={20} />,
    title: "Track Progress",
    desc: "Built-in timer, scoring, and notes to monitor growth",
    color: "text-violet-500",
    bg: "bg-violet-500/10",
  },
]

export default function Home() {
  const [ready, setReady] = useState(false)
  const [showFeatures, setShowFeatures] = useState(false)

  useEffect(() => {
    const t1 = setTimeout(() => setReady(true), 2500)
    const t2 = setTimeout(() => setShowFeatures(true), 3000)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [])

  return (
    <div className="bg-grid min-h-screen w-full">
      <Header />

      {!ready ? (
        <div className="flex min-h-screen flex-col items-center justify-center gap-8 px-5">
          <div className="animate-fadeInUp flex flex-col items-center gap-4">
            <div className="glow-teal flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-teal-500 to-blue-600 shadow-2xl">
              <FiZap size={36} className="text-white" />
            </div>
            <div className="flex flex-col items-center gap-1">
              <h1 className="gradient-text text-4xl font-black tracking-tight">Tech Interview Prep</h1>
              <p className="text-sm font-medium" style={{ color: "var(--muted)" }}>
                Preparing your workspace...
              </p>
            </div>
          </div>
          <Loading message="Initializing..." />
        </div>
      ) : (
        <main className="mx-auto flex min-h-screen max-w-7xl flex-col items-center justify-center gap-16 px-5 py-24">
          {/* Hero */}
          <div className="animate-fadeInUp flex flex-col items-center gap-5 text-center">
            <div
              className="flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold tracking-wide uppercase"
              style={{
                background: "var(--accent-light)",
                color: "var(--accent)",
                border: "1px solid var(--accent)",
              }}
            >
              <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-current" />
              AI-Powered Interview Training
            </div>

            <h1 className="max-w-3xl text-4xl leading-tight font-black tracking-tight sm:text-5xl lg:text-6xl">
              Ace Your Next <span className="gradient-text">Tech Interview</span> with Confidence
            </h1>

            <p className="max-w-xl text-base leading-relaxed sm:text-lg" style={{ color: "var(--muted)" }}>
              Generate role-specific, AI-crafted interview questions tailored to your field, experience, and difficulty — and practice like it&apos;s the real deal.
            </p>
          </div>

          {showFeatures && (
            <div className="stagger-children grid w-full max-w-3xl grid-cols-1 gap-4 sm:grid-cols-3">
              {features.map(({ icon, title, desc, color, bg }) => (
                <div
                  key={title}
                  className="flex flex-col gap-3 rounded-2xl p-5 transition-transform duration-200 hover:-translate-y-1"
                  style={{
                    background: "var(--card)",
                    border: "1px solid var(--card-border)",
                  }}
                >
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${bg} ${color}`}>{icon}</div>
                  <div>
                    <p className="mb-1 text-sm font-bold" style={{ color: "var(--foreground)" }}>
                      {title}
                    </p>
                    <p className="text-xs leading-relaxed" style={{ color: "var(--muted)" }}>
                      {desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {showFeatures && (
            <div className="animate-fadeInUp w-full max-w-2xl">
              <Form />
            </div>
          )}
        </main>
      )}
    </div>
  )
}
