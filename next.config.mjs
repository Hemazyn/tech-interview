/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
  },
  // Next 15.5's in-build linter passes ESLint v9-removed CLI flags when using
  // a flat config with ESLint 8. Linting is enforced by the dedicated
  // `npm run lint` gate in CI (see .github/workflows/ci.yml).
  eslint: {
    ignoreDuringBuilds: true,
  },
}

export default nextConfig
