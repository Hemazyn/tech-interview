"use client"
import { FiX, FiCommand } from "react-icons/fi"

const shortcuts = [
  { keys: ["1", "2", "3", "4"], action: "Select option A, B, C, or D" },
  { keys: ["N"], action: "Jump to next unanswered question" },
  { keys: ["M"], action: "Mark / unmark current question for review" },
  { keys: ["Space"], action: "Reveal / hide current answer" },
  { keys: ["S"], action: "Submit all answers" },
  { keys: ["?"], action: "Show this shortcuts panel" },
  { keys: ["Esc"], action: "Close any open modal" },
]

const Kbd = ({ children }) => (
  <kbd
    className="rounded-md px-2 py-0.5 text-[11px] font-bold"
    style={{
      background: "var(--background)",
      border: "1px solid var(--card-border)",
      color: "var(--foreground)",
      fontFamily: "monospace",
    }}
  >
    {children}
  </kbd>
)

const KeyboardShortcutsModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      {/* Backdrop */}
      <div className="absolute inset-0 backdrop-blur-sm" style={{ background: "rgba(0,0,0,0.5)" }} onClick={onClose} />

      {/* Modal */}
      <div
        className="animate-fadeInUp relative w-full max-w-sm overflow-hidden rounded-2xl p-6 shadow-2xl"
        style={{
          background: "var(--card)",
          border: "1px solid var(--card-border)",
        }}
      >
        {/* Close button */}
        <button onClick={onClose} className="absolute top-4 right-4 rounded-full p-2 transition-colors" style={{ background: "var(--background)", color: "var(--muted)" }} aria-label="Close shortcuts panel">
          <FiX size={16} />
        </button>

        {/* Title */}
        <h3 className="mb-1 flex items-center gap-2 text-lg font-black" style={{ color: "var(--foreground)" }}>
          <FiCommand size={18} />
          Keyboard Shortcuts
        </h3>
        <p className="mb-5 text-xs" style={{ color: "var(--muted)" }}>
          Navigate faster without touching your mouse.
        </p>

        {/* Shortcuts list */}
        <div className="flex flex-col gap-3">
          {shortcuts.map(({ keys, action }) => (
            <div key={action} className="flex items-center justify-between gap-3">
              <span className="text-sm" style={{ color: "var(--foreground)" }}>
                {action}
              </span>

              <div className="flex shrink-0 items-center gap-1">
                {keys.map((k, i) => (
                  <span key={k} className="flex items-center gap-1">
                    <Kbd>{k}</Kbd>
                    {/* Show separator between keys except last */}
                    {i < keys.length - 1 && (
                      <span className="text-[10px]" style={{ color: "var(--muted)" }}>
                        /
                      </span>
                    )}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Footer hint */}
        <div
          className="mt-5 rounded-xl p-3 text-center text-[11px]"
          style={{
            background: "var(--background)",
            border: "1px solid var(--card-border)",
            color: "var(--muted)",
          }}
        >
          Press <Kbd>?</Kbd> anytime to toggle this panel
        </div>
      </div>
    </div>
  )
}

export default KeyboardShortcutsModal
