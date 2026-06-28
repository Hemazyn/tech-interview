import { Suspense } from "react"
import DashboardPage from "./DashboardPage"
import { Loading } from "@/components"

export const metadata = {
  title: "Dashboard",
  description: "View your interview prep progress, history, and bookmarked questions.",
}

export default function Dashboard() {
  return (
    <Suspense fallback={<Loading message="Loading dashboard..." />}>
      <DashboardPage />
    </Suspense>
  )
}
