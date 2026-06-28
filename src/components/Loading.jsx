const Loading = ({ message = "Generating your questions..." }) => {
  return (
    <div className="flex flex-col items-center justify-center gap-6 py-20">
      <div className="relative h-16 w-16">
        <div className="absolute inset-0 rounded-full border-4 border-[var(--card-border)]" />
        <div className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-[var(--accent)]" />
        <div className="absolute inset-2 rounded-full" style={{ background: "var(--accent-light)" }} />
        <div className="absolute inset-0 flex items-center justify-center text-lg" style={{ color: "var(--accent)" }}>
          ⚡
        </div>
      </div>

      <div className="flex flex-col items-center gap-2 text-center">
        <p className="text-sm font-semibold tracking-wide" style={{ color: "var(--foreground)" }}>
          {message}
        </p>
        <div className="flex items-center gap-1.5">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="pulse-dot h-1.5 w-1.5 rounded-full"
              style={{
                background: "var(--accent)",
                animationDelay: `${i * 0.3}s`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

export default Loading
