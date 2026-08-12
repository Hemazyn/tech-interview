import { Suspense } from "react"
import InterviewPage from "./InterviewPage"
import { Loading } from "@/components"

export async function generateMetadata({ searchParams }) {
  const params = await searchParams
  const role = params.role ? decodeURIComponent(params.role) : "your target role"
  return {
    title: `AI Mock Interview — ${role}`,
    description: `Practice a live AI mock interview for a ${role} role — get real questions, feedback, and scoring from a senior interviewer.`,
  }
}

export default function Interview() {
  return (
    <Suspense fallback={<Loading message="Setting up the interview room..." />}>
      <InterviewPage />
    </Suspense>
  )
}
