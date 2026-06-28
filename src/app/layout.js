import { Lato } from "next/font/google"
import "./globals.css"
import { ThemeProvider } from "@/components/ThemeProvider"

const lato = Lato({
  subsets: ["latin"],
  weight: ["100", "300", "400", "700", "900"],
  display: "swap",
})

export const metadata = {
  metadataBase: new URL("https://tech-interview-steel.vercel.app/"),
  title: {
    default: "Tech Interview Prep — AI-Powered Interview Training",
    template: "%s | Tech Interview Prep",
  },
  description: "Prepare for any tech interview with AI-generated, role-specific questions. Supports all levels, fields, and difficulty — with scoring, timer, and progress tracking.",
  keywords: ["tech interview", "interview prep", "coding interview", "software engineer interview", "AI interview questions", "frontend interview", "backend interview", "system design", "behavioral interview"],
  authors: [{ name: "Tech Interview Prep" }],
  openGraph: {
    title: "Tech Interview Prep — AI-Powered Interview Training",
    description: "AI-generated interview questions for any tech role, field, or experience level.",
    type: "website",
    locale: "en_US",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Tech Interview Prep",
    description: "AI-powered tech interview training platform",
    images: ["/og-image.png"],
  },
  manifest: "/manifest.json",
  icons: {
    icon: "/tip.png",
    apple: "/tip.png",
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${lato.className} antialiased`}>
        <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-lg focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white" style={{ background: "var(--accent)" }}>
          Skip to main content
        </a>
        <ThemeProvider>
          <main id="main-content">{children}</main>
        </ThemeProvider>
      </body>
    </html>
  )
}
