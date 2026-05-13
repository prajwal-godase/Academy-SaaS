import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import dbConnect from "@/lib/db"
import User from "@/models/User"
import ClassModel from "@/models/Class"
import Session from "@/models/Session"
import Payment from "@/models/Payment"
import Settings from "@/models/Settings"
import TopBar from "@/components/shared/TopBar"
import TutorsPageClient from "./TutorsPageClient"
import { getCurrentYearMonth } from "@/lib/utils"

export default async function AdminTutorsPage({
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

  const tutors = await User.find({ role: "tutor", isArchived: false }).sort({ name: 1 }).lean()
  const rawSettings = await Settings.findOne().lean()
  const settings = {
    currency: rawSettings?.currency ?? "INR",
    currencySymbol: rawSettings?.currencySymbol ?? "₹",
    academyName: rawSettings?.academyName ?? "Mentoring Academy",
  }

  const tutorData = await Promise.all(
    tutors.map(async (tutor) => {
      const classes = await ClassModel.find({ tutorId: tutor._id, isArchived: false })
        .populate("studentId", "name")
        .lean()

      let totalPayThisMonth = 0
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
            type: "tutor",
          }).lean()

          const amount = sessions.length * cls.tutorPayPerSession
          totalPayThisMonth += amount

          return {
            ...cls,
            _id: cls._id.toString(),
            tutorId: cls.tutorId.toString(),
            studentId: {
              ...((cls.studentId as Record<string, unknown>) ?? {}),
              _id: (cls.studentId as Record<string, unknown>)?._id?.toString(),
            },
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
        _id: tutor._id.toString(),
        name: tutor.name,
        email: tutor.email,
        createdAt: tutor.createdAt.toISOString(),
        totalPayThisMonth,
        classes: classesWithData,
      }
    })
  )

  return (
    <div className="flex flex-col h-full">
      <TopBar title="Tutors" subtitle="Manage tutors and track their earnings" />
      <TutorsPageClient
        tutors={tutorData}
        currentMonth={currentMonth}
        settings={settings}
      />
    </div>
  )
}
