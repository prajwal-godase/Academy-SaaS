import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import dbConnect from "@/lib/db"
import User from "@/models/User"
import ClassModel from "@/models/Class"
import Session from "@/models/Session"
import Payment from "@/models/Payment"
import Settings from "@/models/Settings"
import TopBar from "@/components/shared/TopBar"
import StudentsPageClient from "./StudentsPageClient"
import { getCurrentYearMonth } from "@/lib/utils"

export default async function AdminStudentsPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>
}) {
  const session = await auth()
  if (!session || session.user.role !== "admin") redirect("/login")

  const { month } = await searchParams
  const currentMonth = month ?? getCurrentYearMonth()

  await dbConnect()

  const [year, mon] = currentMonth.split("-").map(Number)
  const start = new Date(year, mon - 1, 1)
  const end = new Date(year, mon, 1)

  const students = await User.find({ role: "student", isArchived: false }).sort({ name: 1 }).lean()
  const rawSettings = await Settings.findOne().lean()
  const settings = {
    currency: rawSettings?.currency ?? "INR",
    currencySymbol: rawSettings?.currencySymbol ?? "₹",
    academyName: rawSettings?.academyName ?? "Mentoring Academy",
  }

  // For each student, get their classes and compute fees
  const studentData = await Promise.all(
    students.map(async (student) => {
      const classes = await ClassModel.find({
        studentId: student._id,
        isArchived: false,
      })
        .populate("tutorId", "name")
        .lean()

      let totalFeeThisMonth = 0
      const classesWithData = await Promise.all(
        classes.map(async (cls) => {
          const sessions = await Session.find({
            classId: cls._id,
            date: { $gte: start, $lt: end },
            status: "approved",
            isArchived: false,
          }).lean()

          const payment = await Payment.findOne({
            classId: cls._id,
            month: currentMonth,
            type: "student",
          }).lean()

          const amount = sessions.length * cls.studentFeePerSession
          totalFeeThisMonth += amount

          return {
            ...cls,
            _id: cls._id.toString(),
            studentId: cls.studentId.toString(),
            tutorId: { ...((cls.tutorId as Record<string, unknown>) ?? {}), _id: (cls.tutorId as Record<string, unknown>)?._id?.toString() },
            sessionCount: sessions.length,
            monthlyAmount: amount,
            payment: payment
              ? {
                  isPaid: payment.isPaid,
                  markedPaidAt: payment.markedPaidAt?.toISOString() ?? null,
                }
              : null,
            sessions: sessions.map((s) => ({
              ...s,
              _id: s._id.toString(),
              classId: s.classId.toString(),
              createdBy: s.createdBy.toString(),
              date: s.date.toISOString(),
              approvedAt: s.approvedAt?.toISOString() ?? null,
            })),
          }
        })
      )

      return {
        _id: student._id.toString(),
        name: student.name,
        email: student.email,
        createdAt: student.createdAt.toISOString(),
        totalFeeThisMonth,
        classes: classesWithData,
      }
    })
  )

  return (
    <div className="flex flex-col h-full">
      <TopBar title="Students" subtitle="Manage enrolled students and track their fees" />
      <StudentsPageClient
        students={studentData}
        currentMonth={currentMonth}
        settings={settings}
      />
    </div>
  )
}
