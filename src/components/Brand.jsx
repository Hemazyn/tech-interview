import Link from "next/link"
import { useId } from "react"

/**
 * The Prepio brand mark — an inline SVG so it stays crisp at any size.
 * `size` is the mark's bounding box in px. `withWordmark` renders the
 * "Prepio" wordmark next to it (used by the sidebar and loading screen).
 */
export function BrandMark({ size = 36, className = "" }) {
  // Unique per-instance gradient IDs so multiple marks never clash in the DOM.
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "")
  const gradId = `prepioGrad-${uid}`
  const shineId = `prepioShine-${uid}`
  return (
    <svg width={size} height={size} viewBox="0 0 512 512" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#14b8a6" />
          <stop offset="55%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#8b5cf6" />
        </linearGradient>
        <linearGradient id={shineId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="118" fill={`url(#${gradId})`} />
      <rect x="24" y="24" width="464" height="464" rx="96" fill={`url(#${shineId})`} />
      <path d="M164 404 V108" stroke="#ffffff" strokeWidth="52" strokeLinecap="round" fill="none" />
      <path d="M192 108 h52 a104 104 0 0 1 0 208 h-52" stroke="#ffffff" strokeWidth="52" strokeLinecap="round" fill="none" />
      <path d="M238 268 l34 -34 v22 M238 268 h22" stroke="#ffffff" strokeWidth="20" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.92" />
      <circle cx="282" cy="216" r="12" fill="#ffffff" opacity="0.92" />
    </svg>
  )
}

export default function Brand({ size = 36, href = "/", withWordmark = true, tagline = "Interview Prep" }) {
  const inner = (
    <span className="flex items-center gap-2.5">
      <BrandMark size={size} />
      {withWordmark && (
        <span className="flex flex-col leading-none">
          <span className="text-[15px] font-black tracking-tight" style={{ color: "var(--foreground)" }}>
            Prepio
          </span>
          <span className="mt-0.5 text-[9.5px] font-bold tracking-[0.18em] uppercase" style={{ color: "var(--muted)" }}>
            {tagline}
          </span>
        </span>
      )}
    </span>
  )

  if (!href) return inner
  return (
    <Link href={href} aria-label="Prepio — home" className="shrink-0 rounded-xl transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]">
      {inner}
    </Link>
  )
}
