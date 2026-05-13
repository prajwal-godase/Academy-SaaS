import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import dbConnect from "@/lib/db"
import ClassModel from "@/models/Class"
import Session from "@/models/Session"
import Settings from "@/models/Settings"
import TopBar from "@/components/shared/TopBar"
import StudentDashboardClient from "./StudentDashboardClient"
import { getCurrentYearMonth } from "@/lib/utils"

export default async function StudentDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>
}) {
  const session = await auth()
  if (!session || session.user.role !== "student") redirect("/login")

  const { month } = await searchParams
  const currentMonth = month ?? getCurrentYearMonth()

  await dbConnect()

  const [year, mon] = currentMonth.split("-").map(Number)
  const start = new Date(year, mon - 1, 1)
  const end = new Date(year, mon, 1)

  const classes = await ClassModel.find({ studentId: session.user.id, isArchived: false })
    .populate("tutorId", "name")
    .lean()

  const rawSettings = await Settings.findOne().lean()
  const settings = {
    currency: rawSettings?.currency ?? "INR",
    currencySymbol: rawSettings?.currencySymbol ?? "₹",
    academyName: rawSettings?.academyName ?? "Mentoring Academy",
  }

  let totalFees = 0
  const classCards = await Promise.all(
    classes.map(async (cls) => {
      const monthSessions = await Session.find({
        classId: cls._id,
        date: { $gte: start, $lt: end },
        isArchived: false,
      }).lean()

      const pendingCount = monthSessions.filter((s) => s.status === "pending").length
      const approvedCount = monthSessions.filter((s) => s.status === "approved").length
      const monthlyFee = approvedCount * cls.studentFeePerSession
      totalFees += monthlyFee

      return {
        _id: cls._id.toString(),
        title: cls.title,
        tutorName: (cls.tutorId as Record<string, string>)?.name ?? "Unknown",
        studentFeePerSession: cls.studentFeePerSession,
        approvedCount,
        pendingCount,
        totalSessions: monthSessions.length,
        monthlyFee,
      }
    })
  )

  return (
    <div className="flex flex-col h-full">
      <TopBar title="My Dashboard" subtitle="Your classes and session approvals" />
      <StudentDashboardClient
        classCards={classCards}
        totalFees={totalFees}
        currentMonth={currentMonth}
        settings={settings}
      />
    </div>
  )
}
