import { auth } from "@/lib/auth"
import { redirect, notFound } from "next/navigation"
import dbConnect from "@/lib/db"
import ClassModel from "@/models/Class"
import Session from "@/models/Session"
import Settings from "@/models/Settings"
import TopBar from "@/components/shared/TopBar"
import StudentClassDetailClient from "./StudentClassDetailClient"
import { getCurrentYearMonth } from "@/lib/utils"

export default async function StudentClassDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ classId: string }>
  searchParams: Promise<{ month?: string }>
}) {
  const session = await auth()
  if (!session || session.user.role !== "student") redirect("/login")

  const { classId } = await params
  const { month } = await searchParams
  const currentMonth = month ?? getCurrentYearMonth()

  await dbConnect()

  const cls = await ClassModel.findById(classId).populate("tutorId", "name").lean()
  if (!cls || (cls.studentId as unknown as { toString(): string }).toString() !== session.user.id) {
    notFound()
  }

  const [year, mon] = currentMonth.split("-").map(Number)
  const start = new Date(year, mon - 1, 1)
  const end = new Date(year, mon, 1)

  const [allSessions, settings] = await Promise.all([
    Session.find({ classId, isArchived: false }).sort({ date: -1, time: -1 }).lean(),
    Settings.findOne().lean(),
  ])

  const monthSessions = allSessions.filter((s) => {
    const d = new Date(s.date)
    return d >= start && d < end
  })

  const approvedCount = monthSessions.filter((s) => s.status === "approved").length
  const monthlyFee = approvedCount * cls.studentFeePerSession

  const serialized = allSessions.map((s) => ({
    _id: s._id.toString(),
    title: s.title,
    date: s.date.toISOString(),
    time: s.time,
    durationMinutes: s.durationMinutes,
    status: s.status,
    classId: s.classId.toString(),
    approvedAt: s.approvedAt?.toISOString() ?? null,
  }))

  return (
    <div className="flex flex-col h-full">
      <TopBar
        title={cls.title}
        subtitle={`Tutor: ${(cls.tutorId as Record<string, string>)?.name}`}
      />
      <StudentClassDetailClient
        classData={{
          _id: cls._id.toString(),
          title: cls.title,
          tutorName: (cls.tutorId as Record<string, string>)?.name ?? "Unknown",
          studentFeePerSession: cls.studentFeePerSession,
        }}
        sessions={serialized}
        currentMonth={currentMonth}
        monthlyFee={monthlyFee}
        approvedCount={approvedCount}
        settings={{
          currency: settings?.currency ?? "INR",
          currencySymbol: settings?.currencySymbol ?? "₹",
        }}
      />
    </div>
  )
}
