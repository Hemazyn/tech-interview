"use client"
import { useState, useRef, useEffect } from "react"
import { FiChevronDown, FiCheck } from "react-icons/fi"

const CustomSelect = ({ name, value, onChange, options, placeholder = "Select...", icon }) => {
  const [isOpen, setIsOpen] = useState(false)
  const [highlightedIndex, setHighlightedIndex] = useState(-1)
  const dropdownRef = useRef(null)
  const listRef = useRef(null)

  const selectedOption = options.find((opt) => opt.value === value)

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false)
        setHighlightedIndex(-1)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  // Keyboard navigation
  const handleKeyDown = (e) => {
    if (!isOpen && (e.key === "Enter" || e.key === " " || e.key === "ArrowDown")) {
      e.preventDefault()
      setIsOpen(true)
      setHighlightedIndex(0)
      return
    }

    if (!isOpen) return

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault()
        setHighlightedIndex((prev) => (prev < options.length - 1 ? prev + 1 : 0))
        break
      case "ArrowUp":
        e.preventDefault()
        setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : options.length - 1))
        break
      case "Enter":
      case " ":
        e.preventDefault()
        if (highlightedIndex >= 0) {
          handleSelect(options[highlightedIndex])
        }
        break
      case "Escape":
        setIsOpen(false)
        setHighlightedIndex(-1)
        break
      default:
        break
    }
  }

  // Scroll highlighted item into view
  useEffect(() => {
    if (isOpen && listRef.current && highlightedIndex >= 0) {
      const items = listRef.current.querySelectorAll("[data-option]")
      if (items[highlightedIndex]) {
        items[highlightedIndex].scrollIntoView({ block: "nearest" })
      }
    }
  }, [highlightedIndex, isOpen])

  const handleSelect = (option) => {
    onChange({ target: { name, value: option.value } })
    setIsOpen(false)
    setHighlightedIndex(-1)
  }

  return (
    <div ref={dropdownRef} className="relative w-full">
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => {
          setIsOpen(!isOpen)
          if (!isOpen) setHighlightedIndex(value ? options.findIndex((o) => o.value === value) : 0)
        }}
        onKeyDown={handleKeyDown}
        className="group flex w-full cursor-pointer items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm transition-all duration-200"
        style={{
          background: "var(--card)",
          border: isOpen ? "1.5px solid var(--accent)" : "1px solid var(--card-border)",
          boxShadow: isOpen ? "0 0 0 3px rgba(20, 184, 166, 0.12)" : "none",
          color: selectedOption ? "var(--foreground)" : "var(--muted)",
        }}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-2.5 truncate">
          {/* Icon */}
          {icon && (
            <span
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors duration-200"
              style={{
                background: selectedOption ? "var(--accent-light)" : "var(--background)",
                color: selectedOption ? "var(--accent)" : "var(--muted)",
              }}
            >
              {icon}
            </span>
          )}

          {/* Label */}
          <span className={`truncate ${selectedOption ? "font-medium" : "font-normal"}`}>{selectedOption ? selectedOption.label : placeholder}</span>

          {/* Badge for selected */}
          {selectedOption?.badge && (
            <span
              className="ml-1 hidden rounded-full px-1.5 py-0.5 text-[10px] font-bold tracking-wider uppercase sm:inline"
              style={{
                background: "var(--accent-light)",
                color: "var(--accent)",
              }}
            >
              {selectedOption.badge}
            </span>
          )}
        </div>

        {/* Chevron */}
        <FiChevronDown
          size={16}
          className="shrink-0 transition-transform duration-200"
          style={{
            color: isOpen ? "var(--accent)" : "var(--muted)",
            transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
          }}
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          className="absolute z-50 mt-1.5 w-full overflow-hidden rounded-xl shadow-2xl"
          style={{
            background: "var(--card)",
            border: "1px solid var(--card-border)",
            animation: "dropdownIn 0.15s ease-out",
          }}
        >
          {/* Search hint */}
          {options.length > 5 && (
            <div
              className="border-b px-3.5 py-2 text-[11px] font-medium"
              style={{
                borderColor: "var(--card-border)",
                color: "var(--muted)",
              }}
            >
              ↑↓ Navigate · Enter to select · Esc to close
            </div>
          )}

          {/* Options List */}
          <ul ref={listRef} role="listbox" className="max-h-60 overflow-y-auto py-1" style={{ scrollbarWidth: "thin" }}>
            {options.map((option, index) => {
              const isSelected = option.value === value
              const isHighlighted = index === highlightedIndex

              return (
                <li
                  key={option.value}
                  data-option
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleSelect(option)}
                  onMouseEnter={() => setHighlightedIndex(index)}
                  className="flex cursor-pointer items-center justify-between gap-2 px-3.5 py-2.5 text-sm transition-colors duration-100"
                  style={{
                    background: isHighlighted ? "var(--accent-light)" : isSelected ? "rgba(20, 184, 166, 0.05)" : "transparent",
                    color: isSelected ? "var(--accent)" : "var(--foreground)",
                  }}
                >
                  <div className="flex items-center gap-2.5">
                    {/* Option icon / dot */}
                    {option.icon ? (
                      <span
                        className="flex h-6 w-6 items-center justify-center rounded-md text-xs"
                        style={{
                          background: isSelected ? "var(--accent-light)" : "var(--background)",
                          color: isSelected ? "var(--accent)" : "var(--muted)",
                        }}
                      >
                        {option.icon}
                      </span>
                    ) : (
                      <span
                        className="h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{
                          background: isSelected ? "var(--accent)" : "var(--card-border)",
                        }}
                      />
                    )}

                    <div className="flex flex-col">
                      <span className={`${isSelected ? "font-semibold" : "font-medium"}`}>{option.label}</span>
                      {option.description && (
                        <span className="text-[11px] leading-tight" style={{ color: "var(--muted)" }}>
                          {option.description}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Check mark */}
                  {isSelected && <FiCheck size={15} className="shrink-0" style={{ color: "var(--accent)" }} />}
                </li>
              )
            })}
          </ul>
        </div>
      )}

      {/* Animation keyframe */}
      <style jsx>{`
        @keyframes dropdownIn {
          from {
            opacity: 0;
            transform: translateY(-6px) scale(0.98);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
      `}</style>
    </div>
  )
}

export default CustomSelect
