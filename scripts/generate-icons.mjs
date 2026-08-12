// Regenerates the PWA icon set from public/brand/prepio-mark.svg.
// Usage: node scripts/generate-icons.mjs
import sharp from "sharp"
import { mkdir } from "node:fs/promises"

const SRC = "public/brand/prepio-mark.svg"
const OUT = "public/icons"

const targets = [
  { file: "prepio-192.png", size: 192 },
  { file: "prepio-512.png", size: 512 },
  { file: "apple-touch-icon.png", size: 180 },
  { file: "favicon.png", size: 32 },
]

await mkdir(OUT, { recursive: true })

for (const { file, size } of targets) {
  await sharp(SRC)
    .resize(size, size, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(`${OUT}/${file}`)
  console.log(`✓ ${file} (${size}x${size})`)
}

console.log("Icon set regenerated.")
