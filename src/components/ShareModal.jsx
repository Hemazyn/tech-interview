"use client"
import { useState } from "react"
import { FiShare2, FiX, FiLink, FiTwitter, FiLinkedin, FiCheck } from "react-icons/fi"

const ShareModal = ({ isOpen, onClose, sessionData }) => {
  const [copied, setCopied] = useState(false)

  if (!isOpen) return null

  const shareText = `🎯 Just completed a ${sessionData?.role} interview prep session on Tech Interview Prep!\n\n✅ Score: ${sessionData?.accuracy}% (${sessionData?.correct}/${sessionData?.totalQuestions})\n📚 Field: ${sessionData?.field}\n⚡ Difficulty: ${sessionData?.difficulty}\n\nPractice here:`
  const shareUrl = typeof window !== "undefined" ? window.location.origin : ""

  const handleCopy = async () => {
    await navigator.clipboard.writeText(`${shareText} ${shareUrl}`)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleTwitter = () => {
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`
    window.open(url, "_blank")
  }

  const handleLinkedIn = () => {
    const url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`
    window.open(url, "_blank")
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      {/* Backdrop */}
      <div className="absolute inset-0 backdrop-blur-sm" style={{ background: "rgba(0,0,0,0.5)" }} onClick={onClose} />

      {/* Modal */}
      <div
        className="animate-fadeInUp relative w-full max-w-md overflow-hidden rounded-2xl p-6 shadow-2xl"
        style={{
          background: "var(--card)",
          border: "1px solid var(--card-border)",
        }}
      >
        <button onClick={onClose} className="absolute top-4 right-4 rounded-full p-2" style={{ background: "var(--background)", color: "var(--muted)" }}>
          <FiX size={16} />
        </button>

        <h3 className="mb-1 text-lg font-black" style={{ color: "var(--foreground)" }}>
          Share Your Results 🎉
        </h3>
        <p className="mb-5 text-sm" style={{ color: "var(--muted)" }}>
          Let your network know you're leveling up.
        </p>

        {/* Preview */}
        <div
          className="mb-5 rounded-xl p-4 text-sm leading-relaxed"
          style={{
            background: "var(--background)",
            border: "1px solid var(--card-border)",
            color: "var(--foreground)",
            whiteSpace: "pre-line",
          }}
        >
          {shareText}
        </div>

        {/* Share buttons */}
        <div className="flex flex-col gap-2">
          <button
            onClick={handleCopy}
            className="flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-semibold text-white transition-all"
            style={{
              background: copied ? "#22c55e" : "linear-gradient(135deg, var(--accent), #3b82f6)",
            }}
          >
            {copied ? <FiCheck size={16} /> : <FiLink size={16} />}
            {copied ? "Copied to clipboard!" : "Copy to Clipboard"}
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button onClick={handleTwitter} className="flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white" style={{ background: "#1DA1F2" }}>
              <FiTwitter size={15} /> Twitter / X
            </button>

            <button onClick={handleLinkedIn} className="flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white" style={{ background: "#0A66C2" }}>
              <FiLinkedin size={15} /> LinkedIn
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ShareModal
