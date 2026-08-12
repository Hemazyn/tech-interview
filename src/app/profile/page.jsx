import { Suspense } from "react"
import ProfilePage from "./ProfilePage"
import { Loading } from "@/components"

export const metadata = {
  title: "My Resume",
  description: "Upload or paste your resume — Prepio structures it, stores it privately in your browser, and uses it to analyze job matches and tailor your CV.",
}

export default function Profile() {
  return (
    <Suspense fallback={<Loading message="Loading resume profile..." />}>
      <ProfilePage />
    </Suspense>
  )
}
