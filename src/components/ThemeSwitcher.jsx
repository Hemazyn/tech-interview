"use client"
import { useTheme } from "@/components/ThemeProvider"
import { GrSystem } from "react-icons/gr"
import { LuMoonStar, LuSunMoon } from "react-icons/lu"

const ThemeSwitcher = ({ compact = false }) => {
  const { theme, setTheme } = useTheme()

  const buttons = [
    {
      value: "system",
      icon: <GrSystem size={13} />,
      title: "System",
      active: "bg-blue-500 text-white shadow-md",
    },
    {
      value: "light",
      icon: <LuSunMoon size={13} />,
      title: "Light",
      active: "bg-amber-400 text-amber-900 shadow-md",
    },
    {
      value: "dark",
      icon: <LuMoonStar size={13} />,
      title: "Dark",
      active: "bg-violet-600 text-white shadow-md",
    },
  ]

  return (
    <div
      className="flex gap-0.5 rounded-full p-1"
      style={{
        background: "var(--card)",
        border: "1px solid var(--card-border)",
      }}
    >
      {buttons.map(({ value, icon, title, active }) => (
        <button key={value} onClick={() => setTheme(value)} title={title} className={`flex cursor-pointer items-center gap-1.5 rounded-full ${compact ? "px-2.5" : "px-3"} py-1.5 text-xs font-medium transition-all duration-200 ${theme === value ? active : "text-[var(--muted)] hover:text-[var(--foreground)]"}`}>
          {icon}
          {/* Labels are hidden when compact (sidebar) so the switcher never overflows the rail */}
          <span className={compact ? "hidden" : "hidden sm:inline"}>{title}</span>
        </button>
      ))}
    </div>
  )
}

export default ThemeSwitcher
