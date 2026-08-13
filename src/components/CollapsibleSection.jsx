"use client"
import { useState } from "react"
import { FiChevronDown, FiChevronUp } from "react-icons/fi"

/**
 * A card whose header toggles the body open/closed — used to keep long
 * result pages (job match, profile) manageable on mobile.
 *
 * - `actions` renders next to the chevron and is NOT part of the toggle
 *   button, so export/copy buttons work independently.
 * - `style` / `bodyStyle` are merged into the card and its body.
 */
export default function CollapsibleSection({
  icon,
  title,
  subtitle,
  actions,
  children,
  defaultOpen = true,
  className = "",
  style,
  bodyStyle,
  contentClassName = "",
  id,
}) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <div
      id={id}
      className={`overflow-hidden rounded-2xl ${className}`}
      style={{ background: "var(--card)", border: "1px solid var(--card-border)", ...style }}
    >
      {/* Header wraps onto two rows on small screens so long titles and
          action buttons (copy / export) never overflow the viewport. */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 p-4 sm:flex-nowrap sm:p-5">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className={`flex min-w-0 flex-1 items-center gap-2.5 text-left transition-opacity hover:opacity-90 ${actions ? "basis-full sm:basis-auto" : "sm:basis-auto"}`}
        >
          {icon && (
            <span
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
              style={{ background: "var(--accent-light)", color: "var(--accent)" }}
            >
              {icon}
            </span>
          )}
          <span className="min-w-0">
            <span className="block truncate text-sm font-black sm:text-base" style={{ color: "var(--foreground)" }}>
              {title}
            </span>
            {subtitle && (
              <span className="mt-0.5 block text-[11px] leading-relaxed sm:text-xs" style={{ color: "var(--muted)" }}>
                {subtitle}
              </span>
            )}
          </span>
        </button>

        <div className="ml-auto flex shrink-0 items-center gap-2">
          {actions}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Collapse section" : "Expand section"}
            className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:opacity-90"
            style={{ background: "var(--background)", border: "1px solid var(--card-border)", color: "var(--muted)" }}
          >
            {open ? <FiChevronUp size={15} /> : <FiChevronDown size={15} />}
          </button>
        </div>
      </div>

      {open && (
        <div
          className={`animate-fadeInUp border-t px-4 py-4 sm:px-5 sm:py-5 ${contentClassName}`}
          style={{ borderColor: "var(--card-border)", ...bodyStyle }}
        >
          {children}
        </div>
      )}
    </div>
  )
}
