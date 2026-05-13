import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import dbConnect from "@/lib/db"
import ClassModel from "@/models/Class"
import TopBar from "@/components/shared/TopBar"
import Link from "next/link"
import { BookOpen, CheckCircle2, Clock } from "lucide-react"
import { getCurrentYearMonth } from "@/lib/utils"
import Session from "@/models/Session"

export default async function StudentClassesListPage({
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

  const classData = await Promise.all(
    classes.map(async (cls) => {
      const monthSessions = await Session.find({
        classId: cls._id,
        date: { $gte: start, $lt: end },
        isArchived: false,
      }).lean()
      return {
        _id: cls._id.toString(),
        title: cls.title,
        tutorName: (cls.tutorId as Record<string, string>)?.name ?? "Unknown",
        pendingCount: monthSessions.filter((s) => s.status === "pending").length,
        approvedCount: monthSessions.filter((s) => s.status === "approved").length,
      }
    })
  )

  return (
    <div className="flex flex-col h-full">
      <TopBar title="My Classes" subtitle="All your enrolled classes" />
      <div className="flex-1 p-6 animate-fade-up">
        {classData.length === 0 ? (
          <div
            className="rounded-2xl flex flex-col items-center justify-center py-20 text-slate-500"
            style={{ border: "1px dashed rgba(255,255,255,0.1)" }}
          >
            <BookOpen className="w-12 h-12 mb-3 opacity-30" />
            <p>You haven&apos;t been enrolled in any classes yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {classData.map((cls) => (
              <Link key={cls._id} href={`/student/classes/${cls._id}`}>
                <div
                  className="rounded-2xl p-5 card-hover cursor-pointer"
                  style={{ background: "hsl(222 45% 10%)", border: "1px solid hsl(var(--border))" }}
                >
                  {cls.pendingCount > 0 && (
                    <div className="mb-2">
                      <span className="text-xs px-2 py-0.5 rounded-full badge-pending font-medium">
                        {cls.pendingCount} pending approval
                      </span>
                    </div>
                  )}
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
                    style={{ background: "rgba(234, 88, 12, 0.18)" }}
                  >
                    <BookOpen className="w-5 h-5 text-orange-400" />
                  </div>
                  <h4 className="text-sm font-semibold text-slate-200 mb-1">{cls.title}</h4>
                  <p className="text-xs text-slate-500 mb-4">Tutor: {cls.tutorName}</p>
                  <div className="flex items-center gap-4 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      {cls.approvedCount} approved
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-amber-400" />
                      {cls.pendingCount} to review
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
