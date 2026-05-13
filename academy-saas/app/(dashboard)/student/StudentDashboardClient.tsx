"use client"

import Link from "next/link"
import { BookOpen, CheckCircle2, Clock, DollarSign } from "lucide-react"
import MonthNavigator from "@/components/shared/MonthNavigator"
import { Badge } from "@/components/ui/badge"
import { formatCurrency, getMonthLabel } from "@/lib/utils"

interface ClassCard {
  _id: string
  title: string
  tutorName: string
  studentFeePerSession: number
  approvedCount: number
  pendingCount: number
  totalSessions: number
  monthlyFee: number
}

interface StudentDashboardClientProps {
  classCards: ClassCard[]
  totalFees: number
  currentMonth: string
  settings: { currency: string; currencySymbol: string }
}

export default function StudentDashboardClient({
  classCards,
  totalFees,
  currentMonth,
  settings,
}: StudentDashboardClientProps) {
  const fmt = (n: number) => formatCurrency(n, settings.currencySymbol, settings.currency)

  return (
    <div className="flex-1 p-6 space-y-6 animate-fade-up">
      {/* Fees chip (subtle) */}
      <div className="flex items-center justify-between">
        <MonthNavigator currentMonth={currentMonth} />
        <div
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm"
          style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}
        >
          <DollarSign className="w-4 h-4 text-orange-400" />
          <span className="text-slate-400">Total fees {getMonthLabel(currentMonth)}:</span>
          <span className="font-semibold text-slate-200">{fmt(totalFees)}</span>
        </div>
      </div>

      {/* Class grid */}
      <div>
        <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-3">
          My Classes
        </h3>
        {classCards.length === 0 ? (
          <div
            className="rounded-2xl flex flex-col items-center justify-center py-16 text-slate-500"
            style={{ border: "1px dashed rgba(255,255,255,0.1)" }}
          >
            <BookOpen className="w-10 h-10 mb-3 opacity-30" />
            <p className="text-sm">You haven&apos;t been enrolled in any classes yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {classCards.map((cls) => (
              <Link key={cls._id} href={`/student/classes/${cls._id}`}>
                <div
                  className="rounded-2xl p-5 card-hover cursor-pointer relative"
                  style={{
                    background: "hsl(222 45% 10%)",
                    border: "1px solid hsl(var(--border))",
                  }}
                >
                  {/* Pending badge */}
                  {cls.pendingCount > 0 && (
                    <div className="absolute top-4 right-4">
                      <Badge
                        className="text-xs badge-pending border-0"
                        style={{ background: "rgba(234, 179, 8, 0.15)" }}
                      >
                        {cls.pendingCount} pending
                      </Badge>
                    </div>
                  )}

                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
                    style={{ background: "rgba(234, 88, 12, 0.18)" }}
                  >
                    <BookOpen className="w-5 h-5 text-orange-400" />
                  </div>

                  <h4 className="text-sm font-semibold text-slate-200 mb-1 pr-20">{cls.title}</h4>
                  <p className="text-xs text-slate-500 mb-4">Tutor: {cls.tutorName}</p>

                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 text-slate-500">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      {cls.approvedCount} approved
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-500">
                      <Clock className="w-3.5 h-3.5 text-amber-400" />
                      {cls.pendingCount} to review
                    </div>
                  </div>

                  <div
                    className="mt-3 pt-3 flex items-center justify-between"
                    style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
                  >
                    <span className="text-xs text-slate-500">Monthly fees</span>
                    <span className="text-sm font-semibold text-orange-300">{fmt(cls.monthlyFee)}</span>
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
