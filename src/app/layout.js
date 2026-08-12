import { Lato } from "next/font/google"
import "./globals.css"
import { ThemeProvider, PWAInstaller } from "@/components"
import JsonLd from "@/components/JsonLd"

const lato = Lato({
  subsets: ["latin"],
  weight: ["100", "300", "400", "700", "900"],
  display: "swap",
})

export const metadata = {
  metadataBase: new URL("https://tipprep.vercel.app/"),
  title: {
    default: "Prepio — AI Interview Prep & Job Match",
    template: "%s | Prepio",
  },
  description:
    "Prepio is your AI interview copilot: generate role-specific practice questions, mock interviews with an AI interviewer, job-description match analysis against your resume, and exportable tailored CVs in PDF or DOCX.",
  keywords: [
    "tech interview",
    "interview prep",
    "AI mock interview",
    "coding interview",
    "job match",
    "resume analyzer",
    "tailored CV",
    "software engineer interview",
    "frontend interview",
    "backend interview",
    "system design",
    "behavioral interview",
    "PWA",
  ],
  authors: [{ name: "Emmanuel Tofunmi", url: "https://github.com/Hemazyn" }],
  creator: "Emmanuel Tofunmi",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Prepio — AI Interview Prep & Job Match",
    description: "AI-powered interview training with job-match analysis and exportable tailored CVs.",
    url: "https://tipprep.vercel.app/",
    siteName: "Prepio",
    type: "website",
    locale: "en_US",
    images: [{ url: "/icons/prepio-512.png", alt: "Prepio" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Prepio",
    description: "AI-powered tech interview training platform",
    images: ["/icons/prepio-512.png"],
    creator: "@Hemazyn",
  },
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/brand/prepio-mark.svg", type: "image/svg+xml" },
      { url: "/icons/favicon.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/prepio-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: "/icons/apple-touch-icon.png",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
}

export const viewport = {
  themeColor: "#14b8a6",
  width: "device-width",
  initialScale: 1,
}

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      name: "Prepio",
      url: "https://tipprep.vercel.app/",
      description: "AI-powered technical interview preparation with role-specific questions, mock interviews, and job-match analysis.",
      inLanguage: "en-US",
    },
    {
      "@type": "Organization",
      name: "Prepio",
      url: "https://tipprep.vercel.app/",
      logo: "https://tipprep.vercel.app/icons/prepio-512.png",
      founder: { "@type": "Person", name: "Emmanuel Tofunmi" },
    },
  ],
}

// Applies the saved theme to <html> before first paint to avoid a flash of the
// wrong theme, while keeping all content server-rendered and indexable.
const themeBootScript = `try{var t=localStorage.getItem("theme");var d=t==="dark"||((!t||t==="system")&&window.matchMedia("(prefers-color-scheme: dark)").matches);if(d)document.documentElement.classList.add("dark")}catch(e){}`

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${lato.className} antialiased`}>
        {/* Runs before first paint to pre-apply the saved theme and avoid a flash. */}
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
        <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-100 focus:rounded-lg focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white" style={{ background: "var(--accent)" }}>
          Skip to main content
        </a>
        <ThemeProvider>
          <main id="main-content">{children}</main>
          <PWAInstaller />
        </ThemeProvider>
        <JsonLd data={jsonLd} />
      </body>
    </html>
  )
}
