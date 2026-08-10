import { Lato } from "next/font/google"
import "./globals.css"
import { ThemeProvider } from "@/components/ThemeProvider"
import JsonLd from "@/components/JsonLd"

const lato = Lato({
  subsets: ["latin"],
  weight: ["100", "300", "400", "700", "900"],
  display: "swap",
})

export const metadata = {
  metadataBase: new URL("https://tipprep.vercel.app/"),
  title: {
    default: "Tech Interview Prep — AI-Powered Interview Training",
    template: "%s | Tech Interview Prep",
  },
  description: "Prepare for any tech interview with AI-generated, role-specific questions. Supports all levels, fields, and difficulty — with scoring, timer, and progress tracking.",
  keywords: ["tech interview", "interview prep", "coding interview", "software engineer interview", "AI interview questions", "frontend interview", "backend interview", "system design", "behavioral interview"],
  authors: [{ name: "Emmanuel Tofunmi", url: "https://github.com/Hemazyn" }],
  creator: "Emmanuel Tofunmi",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Tech Interview Prep — AI-Powered Interview Training",
    description: "AI-generated interview questions for any tech role, field, or experience level.",
    url: "https://tipprep.vercel.app/",
    siteName: "Tech Interview Prep",
    type: "website",
    locale: "en_US",
    images: [{ url: "/tip.png", alt: "Tech Interview Prep" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Tech Interview Prep",
    description: "AI-powered tech interview training platform",
    images: ["/tip.png"],
    creator: "@Hemazyn",
  },
  manifest: "/manifest.json",
  icons: {
    icon: "/tip.png",
    apple: "/tip.png",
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
      name: "Tech Interview Prep",
      url: "https://tipprep.vercel.app/",
      description: "AI-powered technical interview preparation with role-specific questions, scoring, and progress tracking.",
      inLanguage: "en-US",
    },
    {
      "@type": "Organization",
      name: "Tech Interview Prep",
      url: "https://tipprep.vercel.app/",
      logo: "https://tipprep.vercel.app/tip.png",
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
        </ThemeProvider>
        <JsonLd data={jsonLd} />
      </body>
    </html>
  )
}
