"use client"

import { useState } from "react"
import { ChevronDown, ChevronRight, Plus, UserCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import MonthNavigator from "@/components/shared/MonthNavigator"
import PaymentStatusButton from "@/components/admin/PaymentStatusButton"
import CreateUserModal from "@/components/admin/CreateUserModal"
import { formatCurrency, formatDate, getMonthLabel } from "@/lib/utils"
import { useRouter } from "next/navigation"

interface Session {
  _id: string
  title: string
  date: string
  time: string
  durationMinutes: number
  status: "pending" | "approved"
}

interface ClassData {
  _id: string
  title: string
  tutorId: { _id: string; name: string }
  studentFeePerSession: number
  sessionCount: number
  monthlyAmount: number
  payment: { isPaid: boolean; markedPaidAt: string | null } | null
  sessions: Session[]
}

interface StudentData {
  _id: string
  name: string
  email: string
  createdAt: string
  totalFeeThisMonth: number
  classes: ClassData[]
}

interface StudentsPageClientProps {
  students: StudentData[]
  currentMonth: string
  settings: { currency: string; currencySymbol: string }
}

export default function StudentsPageClient({
  students,
  currentMonth,
  settings,
}: StudentsPageClientProps) {
  const [expandedStudents, setExpandedStudents] = useState<Set<string>>(new Set())
  const [expandedClasses, setExpandedClasses] = useState<Set<string>>(new Set())
  const [showCreateUser, setShowCreateUser] = useState(false)
  const router = useRouter()

  const fmt = (n: number) => formatCurrency(n, settings.currencySymbol, settings.currency)

  const toggleStudent = (id: string) =>
    setExpandedStudents((prev) => {
      const s = new Set(prev)
      s.has(id) ? s.delete(id) : s.add(id)
      return s
    })

  const toggleClass = (id: string) =>
    setExpandedClasses((prev) => {
      const s = new Set(prev)
      s.has(id) ? s.delete(id) : s.add(id)
      return s
    })

  return (
    <div className="flex-1 p-6 space-y-5 animate-fade-up">
      {/* Header */}
      <div className="flex items-center justify-between">
        <MonthNavigator currentMonth={currentMonth} />
        <Button
          id="admin-add-student-btn"
          size="sm"
          className="gap-2"
          style={{ background: "linear-gradient(135deg, hsl(235 80% 67%), hsl(270 80% 65%))" }}
          onClick={() => setShowCreateUser(true)}
        >
          <Plus className="w-4 h-4" />
          Add Student
        </Button>
      </div>

      {/* Table */}
      <div
        className="rounded-2xl overflow-hidden"
        style={{ border: "1px solid hsl(var(--border))", background: "hsl(222 45% 10%)" }}
      >
        {/* Table header */}
        <div
          className="grid grid-cols-4 px-5 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider"
          style={{ borderBottom: "1px solid hsl(var(--border))" }}
        >
          <div>Student</div>
          <div>Enrolled</div>
          <div>Fees This Month</div>
          <div className="text-right">Actions</div>
        </div>

        {students.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-slate-500">
            <UserCheck className="w-10 h-10 mb-3 opacity-30" />
            <p className="text-sm">No students yet</p>
            <Button
              size="sm"
              variant="ghost"
              className="mt-3 gap-2"
              onClick={() => setShowCreateUser(true)}
            >
              <Plus className="w-3.5 h-3.5" />
              Add your first student
            </Button>
          </div>
        ) : (
          students.map((student) => {
            const isStudentExpanded = expandedStudents.has(student._id)
            return (
              <div key={student._id}>
                {/* Student row */}
                <div
                  className="grid grid-cols-4 px-5 py-4 items-center hover:bg-white/[0.02] cursor-pointer transition-colors group"
                  style={{ borderBottom: "1px solid hsl(var(--border) / 0.5)" }}
                  onClick={() => toggleStudent(student._id)}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white shrink-0"
                      style={{
                        background: "linear-gradient(135deg, hsl(210 80% 55%), hsl(235 80% 65%))",
                      }}
                    >
                      {student.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-200">{student.name}</p>
                      <p className="text-xs text-slate-500">{student.email}</p>
                    </div>
                  </div>
                  <div className="text-sm text-slate-400">
                    {formatDate(student.createdAt)}
                  </div>
                  <div>
                    <span className="text-sm font-semibold text-slate-200">
                      {fmt(student.totalFeeThisMonth)}
                    </span>
                    <span className="text-xs text-slate-500 ml-2">
                      {getMonthLabel(currentMonth)}
                    </span>
                  </div>
                  <div className="flex justify-end">
                    {isStudentExpanded ? (
                      <ChevronDown className="w-4 h-4 text-slate-400" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-slate-300" />
                    )}
                  </div>
                </div>

                {/* Expanded: classes */}
                {isStudentExpanded && (
                  <div
                    className="px-5 pb-4 pt-2 space-y-3"
                    style={{
                      background: "rgba(0,0,0,0.15)",
                      borderBottom: "1px solid hsl(var(--border) / 0.5)",
                    }}
                  >
                    {student.classes.length === 0 ? (
                      <p className="text-sm text-slate-500 pl-11">No classes enrolled</p>
                    ) : (
                      student.classes.map((cls) => {
                        const isClassExpanded = expandedClasses.has(cls._id)
                        return (
                          <div
                            key={cls._id}
                            className="rounded-xl overflow-hidden"
                            style={{ border: "1px solid rgba(255,255,255,0.07)" }}
                          >
                            {/* Class header */}
                            <div
                              className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-white/[0.03] transition-colors"
                              onClick={() => toggleClass(cls._id)}
                            >
                              <div className="flex items-center gap-3">
                                {isClassExpanded ? (
                                  <ChevronDown className="w-4 h-4 text-slate-500" />
                                ) : (
                                  <ChevronRight className="w-4 h-4 text-slate-500" />
                                )}
                                <div>
                                  <p className="text-sm font-medium text-slate-300">{cls.title}</p>
                                  <p className="text-xs text-slate-500">
                                    Tutor: {cls.tutorId.name} • {fmt(cls.studentFeePerSession)}/session
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center gap-3">
                                <div className="text-right">
                                  <p className="text-sm font-semibold text-slate-200">
                                    {fmt(cls.monthlyAmount)}
                                  </p>
                                  <p className="text-xs text-slate-500">
                                    {cls.sessionCount} session{cls.sessionCount !== 1 ? "s" : ""}
                                  </p>
                                </div>
                                <PaymentStatusButton
                                  classId={cls._id}
                                  month={currentMonth}
                                  type="student"
                                  targetUserId={student._id}
                                  totalAmount={cls.monthlyAmount}
                                  isPaid={cls.payment?.isPaid ?? false}
                                  onToggled={() => router.refresh()}
                                />
                              </div>
                            </div>

                            {/* Session history */}
                            {isClassExpanded && (
                              <div
                                style={{
                                  borderTop: "1px solid rgba(255,255,255,0.05)",
                                  background: "rgba(0,0,0,0.1)",
                                }}
                              >
                                {cls.sessions.length === 0 ? (
                                  <p className="text-xs text-slate-500 px-5 py-3">
                                    No sessions this month
                                  </p>
                                ) : (
                                  <table className="w-full text-sm">
                                    <thead>
                                      <tr className="text-xs text-slate-500 uppercase tracking-wider">
                                        <th className="px-5 py-2 text-left">Title</th>
                                        <th className="px-3 py-2 text-left">Date</th>
                                        <th className="px-3 py-2 text-left">Time</th>
                                        <th className="px-3 py-2 text-left">Duration</th>
                                        <th className="px-3 py-2 text-left">Status</th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {cls.sessions.map((s) => (
                                        <tr
                                          key={s._id}
                                          className="border-t border-white/[0.04] hover:bg-white/[0.02]"
                                        >
                                          <td className="px-5 py-2 text-slate-300">{s.title}</td>
                                          <td className="px-3 py-2 text-slate-400">
                                            {formatDate(s.date)}
                                          </td>
                                          <td className="px-3 py-2 text-slate-400">{s.time}</td>
                                          <td className="px-3 py-2 text-slate-400">
                                            {s.durationMinutes}m
                                          </td>
                                          <td className="px-3 py-2">
                                            <span
                                              className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                                                s.status === "approved"
                                                  ? "badge-approved"
                                                  : "badge-pending"
                                              }`}
                                            >
                                              {s.status}
                                            </span>
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                )}
                              </div>
                            )}
                          </div>
                        )
                      })
                    )}
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>

      <CreateUserModal
        open={showCreateUser}
        onClose={() => setShowCreateUser(false)}
        onCreated={() => router.refresh()}
        defaultRole="student"
      />
    </div>
  )
}
