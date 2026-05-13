import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import dbConnect from "@/lib/db"
import ClassModel from "@/models/Class"
import Session from "@/models/Session"
import Settings from "@/models/Settings"
import TopBar from "@/components/shared/TopBar"
import TutorDashboardClient from "./TutorDashboardClient"
import { getCurrentYearMonth } from "@/lib/utils"

export default async function TutorDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>
}) {
  const session = await auth()
  if (!session || session.user.role !== "tutor") redirect("/login")

  const { month } = await searchParams
  const currentMonth = month ?? getCurrentYearMonth()

  await dbConnect()

  const [year, mon] = currentMonth.split("-").map(Number)
  const start = new Date(year, mon - 1, 1)
  const end = new Date(year, mon, 1)

  const classes = await ClassModel.find({ tutorId: session.user.id, isArchived: false })
    .populate("studentId", "name")
    .lean()

  const rawSettings = await Settings.findOne().lean()
  const settings = {
    currency: rawSettings?.currency ?? "INR",
    currencySymbol: rawSettings?.currencySymbol ?? "₹",
    academyName: rawSettings?.academyName ?? "Mentoring Academy",
  }

  let totalEarnings = 0
  const classCards = await Promise.all(
    classes.map(async (cls) => {
      const sessions = await Session.find({
        classId: cls._id,
        date: { $gte: start, $lt: end },
        status: "approved",
        isArchived: false,
      }).lean()

      const allSessions = await Session.find({
        classId: cls._id,
        date: { $gte: start, $lt: end },
        isArchived: false,
      }).lean()

      const monthlyEarnings = sessions.length * cls.tutorPayPerSession
      totalEarnings += monthlyEarnings

      return {
        _id: cls._id.toString(),
        title: cls.title,
        studentName: (cls.studentId as Record<string, string>)?.name ?? "Unknown",
        tutorPayPerSession: cls.tutorPayPerSession,
        approvedSessionCount: sessions.length,
        totalSessionCount: allSessions.length,
        monthlyEarnings,
      }
    })
  )

  return (
    <div className="flex flex-col h-full">
      <TopBar title="My Dashboard" subtitle="Track your earnings and classes" />
      <TutorDashboardClient
        classCards={classCards}
        totalEarnings={totalEarnings}
        currentMonth={currentMonth}
        settings={settings}
        tutorName={session.user.name ?? ""}
      />
    </div>
  )
}
