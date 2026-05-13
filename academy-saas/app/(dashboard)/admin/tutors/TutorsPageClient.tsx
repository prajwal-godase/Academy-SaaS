"use client"

import { useState } from "react"
import { ChevronDown, ChevronRight, Plus, Briefcase } from "lucide-react"
import { Button } from "@/components/ui/button"
import MonthNavigator from "@/components/shared/MonthNavigator"
import PaymentStatusButton from "@/components/admin/PaymentStatusButton"
import CreateUserModal from "@/components/admin/CreateUserModal"
import CreateClassModal from "@/components/admin/CreateClassModal"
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
  studentId: { _id: string; name: string }
  tutorPayPerSession: number
  sessionCount: number
  monthlyAmount: number
  payment: { isPaid: boolean } | null
  sessions: Session[]
}

interface TutorData {
  _id: string
  name: string
  email: string
  createdAt: string
  totalPayThisMonth: number
  classes: ClassData[]
}

interface TutorsPageClientProps {
  tutors: TutorData[]
  currentMonth: string
  settings: { currency: string; currencySymbol: string }
}

export default function TutorsPageClient({ tutors, currentMonth, settings }: TutorsPageClientProps) {
  const [expandedTutors, setExpandedTutors] = useState<Set<string>>(new Set())
  const [expandedClasses, setExpandedClasses] = useState<Set<string>>(new Set())
  const [showCreateUser, setShowCreateUser] = useState(false)
  const [showCreateClass, setShowCreateClass] = useState(false)
  const [prefillTutorId, setPrefillTutorId] = useState<string | undefined>()
  const router = useRouter()

  const fmt = (n: number) => formatCurrency(n, settings.currencySymbol, settings.currency)

  const toggleTutor = (id: string) =>
    setExpandedTutors((prev) => {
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

  const openAddClass = (tutorId: string) => {
    setPrefillTutorId(tutorId)
    setShowCreateClass(true)
  }

  return (
    <div className="flex-1 p-6 space-y-5 animate-fade-up">
      <div className="flex items-center justify-between">
        <MonthNavigator currentMonth={currentMonth} />
        <Button
          id="admin-add-tutor-btn"
          size="sm"
          className="gap-2"
          style={{ background: "linear-gradient(135deg, hsl(235 80% 67%), hsl(270 80% 65%))" }}
          onClick={() => setShowCreateUser(true)}
        >
          <Plus className="w-4 h-4" />
          Add Tutor
        </Button>
      </div>

      <div
        className="rounded-2xl overflow-hidden"
        style={{ border: "1px solid hsl(var(--border))", background: "hsl(222 45% 10%)" }}
      >
        <div
          className="grid grid-cols-4 px-5 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider"
          style={{ borderBottom: "1px solid hsl(var(--border))" }}
        >
          <div>Tutor</div>
          <div>Enrolled</div>
          <div>Pay This Month</div>
          <div className="text-right">Actions</div>
        </div>

        {tutors.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-slate-500">
            <Briefcase className="w-10 h-10 mb-3 opacity-30" />
            <p className="text-sm">No tutors yet</p>
          </div>
        ) : (
          tutors.map((tutor) => {
            const isExpanded = expandedTutors.has(tutor._id)
            return (
              <div key={tutor._id}>
                <div
                  className="grid grid-cols-4 px-5 py-4 items-center hover:bg-white/[0.02] cursor-pointer transition-colors group"
                  style={{ borderBottom: "1px solid hsl(var(--border) / 0.5)" }}
                  onClick={() => toggleTutor(tutor._id)}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white shrink-0"
                      style={{
                        background: "linear-gradient(135deg, hsl(142 71% 45%), hsl(160 80% 40%))",
                      }}
                    >
                      {tutor.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-200">{tutor.name}</p>
                      <p className="text-xs text-slate-500">{tutor.email}</p>
                    </div>
                  </div>
                  <div className="text-sm text-slate-400">{formatDate(tutor.createdAt)}</div>
                  <div>
                    <span className="text-sm font-semibold text-slate-200">
                      {fmt(tutor.totalPayThisMonth)}
                    </span>
                    <span className="text-xs text-slate-500 ml-2">
                      {getMonthLabel(currentMonth)}
                    </span>
                  </div>
                  <div className="flex justify-end">
                    {isExpanded ? (
                      <ChevronDown className="w-4 h-4 text-slate-400" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-slate-300" />
                    )}
                  </div>
                </div>

                {isExpanded && (
                  <div
                    className="px-5 pb-4 pt-2 space-y-3"
                    style={{
                      background: "rgba(0,0,0,0.15)",
                      borderBottom: "1px solid hsl(var(--border) / 0.5)",
                    }}
                  >
                    <div className="flex justify-end">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="gap-2 text-xs text-indigo-400 hover:text-indigo-300"
                        onClick={(e) => {
                          e.stopPropagation()
                          openAddClass(tutor._id)
                        }}
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add Class for {tutor.name}
                      </Button>
                    </div>

                    {tutor.classes.length === 0 ? (
                      <p className="text-sm text-slate-500 pl-11">No classes assigned</p>
                    ) : (
                      tutor.classes.map((cls) => {
                        const isClassExpanded = expandedClasses.has(cls._id)
                        return (
                          <div
                            key={cls._id}
                            className="rounded-xl overflow-hidden"
                            style={{ border: "1px solid rgba(255,255,255,0.07)" }}
                          >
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
                                    Student: {cls.studentId.name} • {fmt(cls.tutorPayPerSession)}/session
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
                                  type="tutor"
                                  targetUserId={tutor._id}
                                  totalAmount={cls.monthlyAmount}
                                  isPaid={cls.payment?.isPaid ?? false}
                                  onToggled={() => router.refresh()}
                                />
                              </div>
                            </div>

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
                                                s.status === "approved" ? "badge-approved" : "badge-pending"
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
        defaultRole="tutor"
      />
      <CreateClassModal
        open={showCreateClass}
        onClose={() => { setShowCreateClass(false); setPrefillTutorId(undefined) }}
        onCreated={() => router.refresh()}
        prefillTutorId={prefillTutorId}
      />
    </div>
  )
}
