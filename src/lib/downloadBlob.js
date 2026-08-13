/**
 * Download a blob as `filename`.
 *
 * Desktop + Android: standard anchor download.
 * iOS (Safari / standalone PWA): anchor downloads can silently fail, so we
 * fall back to the native share sheet ("Save to Files") — the reliable way to
 * keep a file on iOS. If the user cancels, nothing happens (no error toast).
 */
export async function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent || "") && !window.MSStream

  // iOS-first: hand the file to the system share sheet.
  if (isIOS && typeof navigator.share === "function" && typeof navigator.canShare === "function") {
    const file = new File([blob], filename, { type: blob.type || "application/octet-stream" })
    if (navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: filename })
        URL.revokeObjectURL(url)
        return
      } catch (err) {
        // AbortError = the user dismissed the sheet — treat as a cancel.
        if (err?.name === "AbortError") {
          URL.revokeObjectURL(url)
          return
        }
        // Any other failure: fall through to the anchor download.
      }
    }
  }

  // Standard anchor download.
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
