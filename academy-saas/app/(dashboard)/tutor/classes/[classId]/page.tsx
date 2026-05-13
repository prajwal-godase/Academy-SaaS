import { auth } from "@/lib/auth"
import { redirect, notFound } from "next/navigation"
import dbConnect from "@/lib/db"
import ClassModel from "@/models/Class"
import Session from "@/models/Session"
import Settings from "@/models/Settings"
import TopBar from "@/components/shared/TopBar"
import TutorClassDetailClient from "./TutorClassDetailClient"
import { getCurrentYearMonth } from "@/lib/utils"

export default async function TutorClassDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ classId: string }>
  searchParams: Promise<{ month?: string }>
}) {
  const session = await auth()
  if (!session || session.user.role !== "tutor") redirect("/login")

  const { classId } = await params
  const { month } = await searchParams
  const currentMonth = month ?? getCurrentYearMonth()

  await dbConnect()

  const cls = await ClassModel.findById(classId).populate("studentId", "name").lean()
  if (!cls || (cls.tutorId as unknown as { toString(): string }).toString() !== session.user.id) {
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
  const tutorPayPerSession = cls.tutorPayPerSession
  const monthlyEarnings = approvedCount * tutorPayPerSession

  const serializedSessions = allSessions.map((s) => ({
    _id: s._id.toString(),
    title: s.title,
    date: s.date.toISOString(),
    time: s.time,
    durationMinutes: s.durationMinutes,
    status: s.status,
    classId: s.classId.toString(),
    createdBy: s.createdBy.toString(),
    approvedAt: s.approvedAt?.toISOString() ?? null,
    isArchived: s.isArchived,
  }))

  const classData = {
    _id: cls._id.toString(),
    title: cls.title,
    studentName: (cls.studentId as Record<string, string>)?.name ?? "Unknown",
    tutorPayPerSession,
    currency: cls.currency,
  }

  return (
    <div className="flex flex-col h-full">
      <TopBar title={cls.title} subtitle={`Student: ${(cls.studentId as Record<string, string>)?.name}`} />
      <TutorClassDetailClient
        classData={classData}
        sessions={serializedSessions}
        currentMonth={currentMonth}
        monthlyEarnings={monthlyEarnings}
        approvedCount={approvedCount}
        settings={{
          currency: settings?.currency ?? "INR",
          currencySymbol: settings?.currencySymbol ?? "₹",
        }}
      />
    </div>
  )
}
