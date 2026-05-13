import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import dbConnect from "@/lib/db"
import User from "@/models/User"
import ClassModel from "@/models/Class"
import Session from "@/models/Session"
import Settings from "@/models/Settings"
import TopBar from "@/components/shared/TopBar"
import AdminDashboardClient from "./AdminDashboardClient"
import { getCurrentYearMonth } from "@/lib/utils"

async function getAdminStats(currentMonth: string) {
  await dbConnect()

  const [year, mon] = currentMonth.split("-").map(Number)
  const start = new Date(year, mon - 1, 1)
  const end = new Date(year, mon, 1)

  const [studentCount, tutorCount, activeClasses, approvedSessions, settings] =
    await Promise.all([
      User.countDocuments({ role: "student", isArchived: false }),
      User.countDocuments({ role: "tutor", isArchived: false }),
      ClassModel.countDocuments({ isArchived: false }),
      Session.find({ date: { $gte: start, $lt: end }, status: "approved", isArchived: false })
        .populate({
          path: "classId",
          select: "studentFeePerSession tutorPayPerSession adminCommissionPerSession",
        })
        .lean(),
      Settings.findOne().lean(),
    ])

  let totalFees = 0
  let totalPayouts = 0
  let totalCommission = 0

  for (const s of approvedSessions) {
    const cls = s.classId as Record<string, number>
    if (cls) {
      totalFees += cls.studentFeePerSession ?? 0
      totalPayouts += cls.tutorPayPerSession ?? 0
      totalCommission += cls.adminCommissionPerSession ?? 0
    }
  }

  return {
    studentCount,
    tutorCount,
    activeClasses,
    sessionCount: approvedSessions.length,
    totalFees,
    totalPayouts,
    totalCommission,
    settings: {
      currency: settings?.currency ?? "INR",
      currencySymbol: settings?.currencySymbol ?? "₹",
      academyName: settings?.academyName ?? "Mentoring Academy",
    },
  }
}

export default async function AdminDashboardPage() {
  const session = await auth()
  if (!session || session.user.role !== "admin") redirect("/login")

  const currentMonth = getCurrentYearMonth()
  const stats = await getAdminStats(currentMonth)

  return (
    <div className="flex flex-col h-full">
      <TopBar title="Dashboard" subtitle={`Welcome back, ${session.user.name}`} />
      <AdminDashboardClient stats={stats} currentMonth={currentMonth} />
    </div>
  )
}
