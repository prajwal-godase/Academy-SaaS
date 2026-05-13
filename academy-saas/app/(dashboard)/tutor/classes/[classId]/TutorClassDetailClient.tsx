"use client"

import { useState } from "react"
import { Plus, Pencil, Trash2, TrendingUp, CalendarCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import MonthNavigator from "@/components/shared/MonthNavigator"
import CreateSessionModal from "@/components/tutor/CreateSessionModal"
import { formatCurrency, formatDate, getMonthLabel } from "@/lib/utils"
import { toast } from "sonner"
import { useRouter } from "next/navigation"

interface SessionData {
  _id: string
  title: string
  date: string
  time: string
  durationMinutes: number
  status: "pending" | "approved"
  classId: string
  createdBy: string
  approvedAt: string | null
  isArchived: boolean
}

interface TutorClassDetailClientProps {
  classData: {
    _id: string
    title: string
    studentName: string
    tutorPayPerSession: number
    currency: string
  }
  sessions: SessionData[]
  currentMonth: string
  monthlyEarnings: number
  approvedCount: number
  settings: { currency: string; currencySymbol: string }
}

export default function TutorClassDetailClient({
  classData,
  sessions,
  currentMonth,
  monthlyEarnings,
  approvedCount,
  settings,
}: TutorClassDetailClientProps) {
  const [showModal, setShowModal] = useState(false)
  const [editSession, setEditSession] = useState<SessionData | null>(null)
  const router = useRouter()

  const fmt = (n: number) => formatCurrency(n, settings.currencySymbol, settings.currency)

  // Filter sessions for current month display
  const [year, mon] = currentMonth.split("-").map(Number)
  const start = new Date(year, mon - 1, 1)
  const end = new Date(year, mon, 1)
  const monthSessions = sessions.filter((s) => {
    const d = new Date(s.date)
    return d >= start && d < end
  })

  const handleDelete = async (sessionId: string) => {
    if (!confirm("Delete this session?")) return
    const res = await fetch(`/api/sessions/${sessionId}`, { method: "DELETE" })
    if (res.ok) {
      toast.success("Session deleted")
      router.refresh()
    } else {
      const data = await res.json()
      toast.error(data.error || "Failed to delete session")
    }
  }

  const handleEdit = (s: SessionData) => {
    setEditSession(s)
    setShowModal(true)
  }

  return (
    <div className="flex-1 p-6 space-y-5 animate-fade-up">
      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-4">
        <div
          className="rounded-2xl p-5"
          style={{
            background: "linear-gradient(135deg, rgba(98, 112, 243, 0.12), rgba(139, 92, 246, 0.08))",
            border: "1px solid rgba(98, 112, 243, 0.2)",
          }}
        >
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-indigo-400" />
            <span className="text-xs text-slate-400">Earnings — {getMonthLabel(currentMonth)}</span>
          </div>
          <p className="text-2xl font-bold text-white">{fmt(monthlyEarnings)}</p>
          <p className="text-xs text-slate-500 mt-1">{approvedCount} approved sessions</p>
        </div>

        <div
          className="rounded-2xl p-5"
          style={{
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          <div className="flex items-center gap-2 mb-2">
            <CalendarCheck className="w-4 h-4 text-emerald-400" />
            <span className="text-xs text-slate-400">Rate</span>
          </div>
          <p className="text-2xl font-bold text-white">{fmt(classData.tutorPayPerSession)}</p>
          <p className="text-xs text-slate-500 mt-1">per approved session</p>
        </div>
      </div>

      {/* Month nav + Add session */}
      <div className="flex items-center justify-between">
        <MonthNavigator currentMonth={currentMonth} />
        <Button
          id="add-session-btn"
          size="sm"
          className="gap-2"
          style={{ background: "linear-gradient(135deg, hsl(235 80% 67%), hsl(270 80% 65%))" }}
          onClick={() => { setEditSession(null); setShowModal(true) }}
        >
          <Plus className="w-4 h-4" />
          Add Session
        </Button>
      </div>

      {/* Session table */}
      <div
        className="rounded-2xl overflow-hidden"
        style={{ border: "1px solid hsl(var(--border))", background: "hsl(222 45% 10%)" }}
      >
        <div
          className="grid grid-cols-6 px-5 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider"
          style={{ borderBottom: "1px solid hsl(var(--border))" }}
        >
          <div className="col-span-2">Title</div>
          <div>Date</div>
          <div>Time</div>
          <div>Duration</div>
          <div className="text-right">Status / Actions</div>
        </div>

        {monthSessions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-slate-500">
            <p className="text-sm">No sessions in {getMonthLabel(currentMonth)}</p>
          </div>
        ) : (
          monthSessions.map((s) => (
            <div
              key={s._id}
              className="grid grid-cols-6 px-5 py-3.5 items-center hover:bg-white/[0.02] transition-colors"
              style={{ borderBottom: "1px solid hsl(var(--border) / 0.5)" }}
            >
              <div className="col-span-2 text-sm font-medium text-slate-300">{s.title}</div>
              <div className="text-sm text-slate-400">{formatDate(s.date)}</div>
              <div className="text-sm text-slate-400">{s.time}</div>
              <div className="text-sm text-slate-400">{s.durationMinutes}m</div>
              <div className="flex items-center justify-end gap-2">
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    s.status === "approved" ? "badge-approved" : "badge-pending"
                  }`}
                >
                  {s.status}
                </span>
                {s.status === "pending" && (
                  <>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-slate-400 hover:text-indigo-400"
                      onClick={() => handleEdit(s)}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-slate-400 hover:text-red-400"
                      onClick={() => handleDelete(s._id)}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <CreateSessionModal
        classId={classData._id}
        open={showModal}
        onClose={() => { setShowModal(false); setEditSession(null) }}
        onCreated={() => router.refresh()}
        editSession={editSession}
      />
    </div>
  )
}
