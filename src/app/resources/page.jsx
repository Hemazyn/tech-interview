import { Header } from "@/components"
import { FiExternalLink, FiCode, FiServer, FiMonitor, FiUsers, FiBookOpen, FiBriefcase, FiStar } from "react-icons/fi"

export const metadata = {
  title: "Interview Prep Resources",
  description:
    "Curated resources for acing technical interviews at top tech companies — practice platforms, system design guides, frontend deep dives, behavioral tips, and career pages for Meta, Apple, Microsoft, Amazon, Alphabet, Nvidia, OpenAI, Anthropic, and SpaceX.",
  keywords: [
    "interview resources",
    "leetcode",
    "system design",
    "frontend interview",
    "coding practice",
    "MAMAA",
    "MANGOS",
    "FAANG interview prep",
    "tech career resources",
  ],
  alternates: {
    canonical: "/resources",
  },
  openGraph: {
    title: "Interview Prep Resources | Tech Interview Prep",
    description: "Curated practice platforms, system design guides, and career links to interview at top-tier tech companies.",
    url: "https://tipprep.vercel.app/resources",
  },
}

const categories = [
  {
    id: "practice",
    icon: <FiCode size={16} />,
    title: "Practice Platforms",
    blurb: "Hone your problem-solving skills with daily challenges and mock interviews.",
    color: "#14b8a6",
    resources: [
      {
        title: "LeetCode",
        url: "https://leetcode.com/",
        desc: "The industry-standard platform for algorithm and data-structure practice — the single highest-leverage site for big-tech interviews.",
        tag: "Algorithms",
      },
      {
        title: "NeetCode",
        url: "https://neetcode.io/",
        desc: "Curated 150-problem roadmap covering the patterns that actually appear in interviews.",
        tag: "Roadmap",
      },
      {
        title: "HackerRank",
        url: "https://www.hackerrank.com/",
        desc: "Domain-focused challenges for algorithms, SQL, and more — many companies use it directly for screening.",
        tag: "Challenges",
      },
      {
        title: "Codewars",
        url: "https://www.codewars.com/",
        desc: "Community-authored kata ranked by difficulty — great for fast, gamified reps.",
        tag: "Kata",
      },
      {
        title: "Exercism",
        url: "https://exercism.org/",
        desc: "Free code practice with mentor feedback across 70+ languages.",
        tag: "Mentored",
      },
      {
        title: "Interviewing.io",
        url: "https://interviewing.io/",
        desc: "Anonymous mock technical interviews with engineers from top companies.",
        tag: "Mock",
      },
      {
        title: "Pramp",
        url: "https://www.pramp.com/",
        desc: "Free peer-to-peer mock interviews with live feedback.",
        tag: "Mock",
      },
    ],
  },
  {
    id: "algorithms",
    icon: <FiStar size={16} />,
    title: "Algorithms & Data Structures",
    blurb: "Master the fundamentals that every interview loop assumes you know cold.",
    color: "#3b82f6",
    resources: [
      {
        title: "Big-O Cheat Sheet",
        url: "https://www.bigocheatsheet.com/",
        desc: "Time and space complexity of every common data structure and algorithm at a glance.",
        tag: "Reference",
      },
      {
        title: "Grokking Algorithms",
        url: "https://www.manning.com/books/grokking-algorithms",
        desc: "A friendly, visual introduction to the core algorithms used in interviews.",
        tag: "Book",
      },
      {
        title: "The Algorithms",
        url: "https://the-algorithms.com/",
        desc: "Open-source implementations of hundreds of algorithms in many languages.",
        tag: "Open Source",
      },
      {
        title: "AlgoExpert",
        url: "https://www.algoexpert.io/",
        desc: "Structured video explanations paired with curated problem sets.",
        tag: "Video",
      },
    ],
  },
  {
    id: "system-design",
    icon: <FiServer size={16} />,
    title: "System Design",
    blurb: "Designing scalable systems is the differentiator at senior and staff levels.",
    color: "#8b5cf6",
    resources: [
      {
        title: "System Design Primer",
        url: "https://github.com/donnemartin/system-design-primer",
        desc: "The de-facto open-source study guide for large-scale system design interviews.",
        tag: "Open Source",
      },
      {
        title: "ByteByteGo",
        url: "https://bytebytego.com/",
        desc: "Visual explainers of real-world system architectures used by top companies.",
        tag: "Visual",
      },
      {
        title: "Designing Data-Intensive Applications",
        url: "https://dataintensive.net/",
        desc: "The book to read after you've covered the basics — storage, replication, and consistency in depth.",
        tag: "Book",
      },
      {
        title: "Awesome System Design",
        url: "https://github.com/madd86/awesome-system-design",
        desc: "A curated list of learning paths, papers, and interview resources.",
        tag: "Curated",
      },
    ],
  },
  {
    id: "frontend",
    icon: <FiMonitor size={16} />,
    title: "Frontend Deep Dive",
    blurb: "For frontend roles: browsers, rendering, performance, and accessibility.",
    color: "#f59e0b",
    resources: [
      {
        title: "MDN Web Docs",
        url: "https://developer.mozilla.org/",
        desc: "The authoritative reference for HTML, CSS, JavaScript, and web APIs.",
        tag: "Docs",
      },
      {
        title: "web.dev",
        url: "https://web.dev/",
        desc: "Google's guide to performance, Core Web Vitals, and modern web capabilities.",
        tag: "Performance",
      },
      {
        title: "Frontend Developer Roadmap",
        url: "https://roadmap.sh/frontend",
        desc: "A step-by-step path covering every topic expected of a frontend engineer.",
        tag: "Roadmap",
      },
      {
        title: "React Documentation",
        url: "https://react.dev/",
        desc: "The official React docs — hooks, rendering, and patterns worth quoting in interviews.",
        tag: "Docs",
      },
      {
        title: "Next.js Documentation",
        url: "https://nextjs.org/docs",
        desc: "App Router, SSR/ISR/CSR strategies, and the full production framework feature set.",
        tag: "Docs",
      },
    ],
  },
  {
    id: "behavioral",
    icon: <FiUsers size={16} />,
    title: "Behavioral & Career",
    blurb: "Stories, frameworks, and market data that close the loop on any interview loop.",
    color: "#22c55e",
    resources: [
      {
        title: "Cracking the Coding Interview",
        url: "https://www.crackingthecodinginterview.com/",
        desc: "The classic book — 189 questions plus guidance on the full interview process.",
        tag: "Book",
      },
      {
        title: "Exponent",
        url: "https://www.tryexponent.com/",
        desc: "Interview prep for product, engineering, and management with real questions from big tech.",
        tag: "Prep",
      },
      {
        title: "STAR Method Guide",
        url: "https://www.themuse.com/advice/star-interview-method",
        desc: "Structure behavioral answers with Situation, Task, Action, Result.",
        tag: "Framework",
      },
      {
        title: "Levels.fyi",
        url: "https://www.levels.fyi/",
        desc: "Real compensation and leveling data across thousands of companies.",
        tag: "Compensation",
      },
      {
        title: "Glassdoor",
        url: "https://www.glassdoor.com/",
        desc: "Interview questions and experiences shared by actual candidates.",
        tag: "Intelligence",
      },
    ],
  },
  {
    id: "companies",
    icon: <FiBriefcase size={16} />,
    title: "Company Career Pages",
    blurb: "Aim at the benchmark — MAMAA & MANGOS. Apply directly on the careers pages where these teams hire.",
    color: "#ef4444",
    isSpecial: true,
    resources: [
      { title: "Meta Careers", url: "https://www.metacareers.com/", desc: "Software engineering, product, and AI roles at Meta.", tag: "MAMAA" },
      { title: "Apple Careers", url: "https://www.apple.com/careers/", desc: "Hardware, software, and services roles at Apple.", tag: "MAMAA" },
      { title: "Microsoft Careers", url: "https://careers.microsoft.com/", desc: "Azure, AI, and developer-focused roles at Microsoft.", tag: "MAMAA" },
      { title: "Amazon Jobs", url: "https://www.amazon.jobs/", desc: "Amazon's leadership-principle-driven hiring across all orgs.", tag: "MAMAA" },
      { title: "Google Careers", url: "https://careers.google.com/", desc: "Alphabet's flagship — SWE, ML, and infrastructure roles.", tag: "MAMAA" },
      { title: "NVIDIA Careers", url: "https://www.nvidia.com/en-us/about-nvidia/careers/", desc: "The AI hardware leader — CUDA, ML, and silicon roles.", tag: "MANGOS" },
      { title: "OpenAI Careers", url: "https://openai.com/careers/", desc: "Frontier-model research and applied engineering roles.", tag: "MANGOS" },
      { title: "Anthropic Careers", url: "https://www.anthropic.com/careers", desc: "Safety-focused frontier AI research and engineering.", tag: "MANGOS" },
      { title: "SpaceX Careers", url: "https://www.spacex.com/careers/", desc: "Software, embedded, and aerospace engineering at SpaceX.", tag: "MANGOS" },
    ],
  },
]

const ResourceCard = ({ resource, color }) => (
  <a
    href={resource.url}
    target="_blank"
    rel="noopener noreferrer"
    className="group flex flex-col gap-2 rounded-xl p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
    style={{
      background: "var(--card)",
      border: "1px solid var(--card-border)",
    }}
  >
    <div className="flex items-start justify-between gap-2">
      <p className="text-sm font-bold" style={{ color: "var(--foreground)" }}>
        {resource.title}
      </p>
      <FiExternalLink
        size={14}
        className="shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
        style={{ color: "var(--muted)" }}
      />
    </div>
    <p className="text-xs leading-relaxed" style={{ color: "var(--muted)" }}>
      {resource.desc}
    </p>
    <span
      className="mt-auto w-fit rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase"
      style={{ background: `${color}18`, color }}
    >
      {resource.tag}
    </span>
  </a>
)

export default function ResourcesPage() {
  return (
    <>
      <Header />
      <div className="min-h-screen w-full pt-16" style={{ background: "var(--background)" }}>
        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
          {/* ── Page Header ── */}
          <div className="animate-fadeInUp mb-10 flex flex-col items-center gap-4 text-center">
            <div
              className="flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold tracking-wide uppercase"
              style={{
                background: "var(--accent-light)",
                color: "var(--accent)",
                border: "1px solid var(--accent)",
              }}
            >
              <FiBookOpen size={12} />
              Curated Learning Hub
            </div>
            <h1 className="max-w-2xl text-3xl font-black tracking-tight sm:text-4xl" style={{ color: "var(--foreground)" }}>
              Resources to Interview at <span className="gradient-text">MAMAA &amp; MANGOS</span> Level
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed sm:text-base" style={{ color: "var(--muted)" }}>
              Hand-picked practice platforms, system design guides, frontend deep dives, and behavioral frameworks —
              plus direct links to the careers pages of the companies setting the bar for engineering hiring.
            </p>
          </div>

          {/* ── Categories ── */}
          <div className="flex flex-col gap-10">
            {categories.map((cat) => (
              <section key={cat.id} aria-labelledby={`section-${cat.id}`}>
                <div className="mb-4 flex items-center gap-3">
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                    style={{ background: `${cat.color}18`, color: cat.color }}
                  >
                    {cat.icon}
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <h2 id={`section-${cat.id}`} className="text-base font-black tracking-tight sm:text-lg" style={{ color: "var(--foreground)" }}>
                      {cat.title}
                    </h2>
                    <p className="text-xs" style={{ color: "var(--muted)" }}>
                      {cat.blurb}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {cat.resources.map((r) => (
                    <ResourceCard key={r.title} resource={r} color={cat.color} />
                  ))}
                </div>
              </section>
            ))}
          </div>

          {/* ── Footer note ── */}
          <div
            className="mt-12 rounded-2xl p-6 text-center"
            style={{
              background: "var(--card)",
              border: "1px dashed var(--card-border)",
            }}
          >
            <p className="text-sm font-semibold" style={{ color: "var(--foreground)" }}>
              💡 Pro tip
            </p>
            <p className="mx-auto mt-1 max-w-xl text-xs leading-relaxed" style={{ color: "var(--muted)" }}>
              Consistency beats intensity. Pair one practice-platform session with one system-design or frontend topic daily,
              and log your progress on your <a href="/dashboard" className="font-bold" style={{ color: "var(--accent)" }}>dashboard</a> after every session.
            </p>
          </div>
        </div>
      </div>
    </>
  )
}
