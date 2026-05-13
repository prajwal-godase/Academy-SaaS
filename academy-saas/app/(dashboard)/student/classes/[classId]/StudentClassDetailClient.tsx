"use client"

import { useState } from "react"
import { CheckCircle2, DollarSign } from "lucide-react"
import { Button } from "@/components/ui/button"
import MonthNavigator from "@/components/shared/MonthNavigator"
import { formatCurrency, formatDate, getMonthLabel } from "@/lib/utils"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"

interface SessionData {
  _id: string
  title: string
  date: string
  time: string
  durationMinutes: number
  status: "pending" | "approved"
  classId: string
  approvedAt: string | null
}

interface StudentClassDetailClientProps {
  classData: {
    _id: string
    title: string
    tutorName: string
    studentFeePerSession: number
  }
  sessions: SessionData[]
  currentMonth: string
  monthlyFee: number
  approvedCount: number
  settings: { currency: string; currencySymbol: string }
}

function ApproveButton({ sessionId, onApproved }: { sessionId: string; onApproved: () => void }) {
  const [loading, setLoading] = useState(false)

  const handleApprove = async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/sessions/${sessionId}/approve`, {
        method: "PATCH",
      })
      if (res.ok) {
        toast.success("Session approved!")
        onApproved()
      } else {
        const data = await res.json()
        toast.error(data.error || "Failed to approve")
      }
    } catch {
      toast.error("Something went wrong")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button
      size="sm"
      className="h-7 px-3 text-xs gap-1.5"
      onClick={handleApprove}
      disabled={loading}
      style={{ background: "linear-gradient(135deg, hsl(142 71% 45%), hsl(160 80% 40%))" }}
    >
      {loading ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
      ) : (
        <CheckCircle2 className="w-3.5 h-3.5" />
      )}
      Approve
    </Button>
  )
}

export default function StudentClassDetailClient({
  classData,
  sessions,
  currentMonth,
  monthlyFee,
  approvedCount,
  settings,
}: StudentClassDetailClientProps) {
  const router = useRouter()
  const fmt = (n: number) => formatCurrency(n, settings.currencySymbol, settings.currency)

  const [year, mon] = currentMonth.split("-").map(Number)
  const start = new Date(year, mon - 1, 1)
  const end = new Date(year, mon, 1)
  const monthSessions = sessions.filter((s) => {
    const d = new Date(s.date)
    return d >= start && d < end
  })

  const pendingCount = monthSessions.filter((s) => s.status === "pending").length

  return (
    <div className="flex-1 p-6 space-y-5 animate-fade-up">
      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        <div
          className="rounded-2xl p-4 col-span-2"
          style={{
            background: "linear-gradient(135deg, rgba(234, 88, 12, 0.1), rgba(249, 115, 22, 0.06))",
            border: "1px solid rgba(234, 88, 12, 0.2)",
          }}
        >
          <div className="flex items-center gap-2 mb-2">
            <DollarSign className="w-4 h-4 text-orange-400" />
            <span className="text-xs text-slate-400">Fees — {getMonthLabel(currentMonth)}</span>
          </div>
          <p className="text-2xl font-bold text-white">{fmt(monthlyFee)}</p>
          <p className="text-xs text-slate-500 mt-1">
            {approvedCount} approved × {fmt(classData.studentFeePerSession)}
          </p>
        </div>

        <div
          className="rounded-2xl p-4 flex flex-col justify-between"
          style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }}
        >
          {pendingCount > 0 ? (
            <>
              <span className="text-xs text-amber-400 font-medium">{pendingCount} sessions awaiting your approval</span>
              <p className="text-xs text-slate-500 mt-1">Click Approve below to confirm sessions</p>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-6 h-6 text-emerald-400 mb-2" />
              <p className="text-xs text-slate-400">All sessions approved</p>
            </>
          )}
        </div>
      </div>

      {/* Month nav */}
      <div className="flex items-center justify-between">
        <MonthNavigator currentMonth={currentMonth} />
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
          <div className="text-right">Action</div>
        </div>

        {monthSessions.length === 0 ? (
          <div className="py-12 text-center text-slate-500 text-sm">
            No sessions in {getMonthLabel(currentMonth)}
          </div>
        ) : (
          monthSessions.map((s) => (
            <div
              key={s._id}
              className={`grid grid-cols-6 px-5 py-3.5 items-center transition-colors hover:bg-white/[0.02] ${
                s.status === "pending" ? "border-l-2 border-amber-500/40" : ""
              }`}
              style={{ borderBottom: "1px solid hsl(var(--border) / 0.5)" }}
            >
              <div className="col-span-2 text-sm font-medium text-slate-300">{s.title}</div>
              <div className="text-sm text-slate-400">{formatDate(s.date)}</div>
              <div className="text-sm text-slate-400">{s.time}</div>
              <div className="text-sm text-slate-400">{s.durationMinutes}m</div>
              <div className="flex justify-end">
                {s.status === "approved" ? (
                  <span className="text-xs px-2 py-0.5 rounded-full badge-approved font-medium">
                    ✓ Approved
                  </span>
                ) : (
                  <ApproveButton
                    sessionId={s._id}
                    onApproved={() => router.refresh()}
                  />
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
