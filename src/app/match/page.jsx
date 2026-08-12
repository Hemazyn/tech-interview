import { Suspense } from "react"
import MatchPage from "./MatchPage"
import { Loading } from "@/components"

export const metadata = {
  title: "Job Match",
  description: "Paste any job description and Prepio analyzes your success rate against your resume, prepares intense interview questions, and exports a tailored CV as PDF or DOCX.",
}

export default function Match() {
  return (
    <Suspense fallback={<Loading message="Loading job match..." />}>
      <MatchPage />
    </Suspense>
  )
}
