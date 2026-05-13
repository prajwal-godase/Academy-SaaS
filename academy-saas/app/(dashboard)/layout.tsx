import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import Sidebar from "@/components/shared/Sidebar"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()

  if (!session?.user) {
    redirect("/login")
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar
        role={session.user.role as "admin" | "tutor" | "student"}
        userName={session.user.name ?? "User"}
      />
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  )
}
