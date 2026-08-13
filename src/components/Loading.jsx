import { BrandMark } from "./Brand"

const Loading = ({ message = "Generating your questions..." }) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-[100] flex items-center justify-center"
      style={{
        background: "color-mix(in srgb, var(--background) 80%, transparent)",
        backdropFilter: "blur(10px)",
        WebkitBackdropFilter: "blur(10px)",
      }}
    >
      <div className="flex flex-col items-center gap-6">
        {/* Brand mark with dual orbit rings */}
        <div className="relative flex items-center justify-center">
          <div className="absolute -inset-3 animate-spin rounded-full border-2 border-transparent border-t-[var(--accent)]" />
          <div className="absolute -inset-6 animate-spin rounded-full border-2 border-transparent border-b-[var(--accent-blue)] opacity-70" style={{ animationDuration: "1.15s", animationDirection: "reverse" }} />
          <div className="brand-glow">
            <BrandMark size={76} />
          </div>
        </div>

        <div className="flex max-w-[88vw] flex-col items-center gap-3 px-4 text-center sm:max-w-md sm:px-0">
          <p className="text-sm font-bold tracking-wide break-words text-balance" style={{ color: "var(--foreground)" }}>
            {message}
          </p>
          <div className="h-1.5 w-52 max-w-[70vw] overflow-hidden rounded-full" style={{ background: "var(--card-border)" }}>
            <div className="loading-shimmer h-full w-full rounded-full" />
          </div>
        </div>
      </div>
    </div>
  )
}

export default Loading
