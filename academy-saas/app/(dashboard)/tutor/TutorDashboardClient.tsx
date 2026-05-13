"use client"

import Link from "next/link"
import { TrendingUp, BookOpen, CheckCircle2, Clock } from "lucide-react"
import MonthNavigator from "@/components/shared/MonthNavigator"
import { formatCurrency, getMonthLabel } from "@/lib/utils"

interface ClassCard {
  _id: string
  title: string
  studentName: string
  tutorPayPerSession: number
  approvedSessionCount: number
  totalSessionCount: number
  monthlyEarnings: number
}

interface TutorDashboardClientProps {
  classCards: ClassCard[]
  totalEarnings: number
  currentMonth: string
  settings: { currency: string; currencySymbol: string }
  tutorName: string
}

export default function TutorDashboardClient({
  classCards,
  totalEarnings,
  currentMonth,
  settings,
  tutorName,
}: TutorDashboardClientProps) {
  const fmt = (n: number) => formatCurrency(n, settings.currencySymbol, settings.currency)

  return (
    <div className="flex-1 p-6 space-y-6 animate-fade-up">
      {/* Earnings hero */}
      <div
        className="rounded-2xl p-6 relative overflow-hidden"
        style={{
          background: "linear-gradient(135deg, rgba(98, 112, 243, 0.15) 0%, rgba(139, 92, 246, 0.12) 100%)",
          border: "1px solid rgba(98, 112, 243, 0.25)",
        }}
      >
        <div className="absolute top-0 right-0 w-48 h-48 rounded-full opacity-10 pointer-events-none"
          style={{ background: "radial-gradient(circle, hsl(235 80% 67%), transparent)", transform: "translate(30%, -30%)" }}
        />
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-slate-400 mb-1">Total Earnings</p>
            <p className="text-4xl font-bold text-white">{fmt(totalEarnings)}</p>
            <p className="text-sm text-indigo-300 mt-2">{getMonthLabel(currentMonth)}</p>
          </div>
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center"
            style={{ background: "rgba(98, 112, 243, 0.25)" }}
          >
            <TrendingUp className="w-6 h-6 text-indigo-400" />
          </div>
        </div>
        <div className="mt-4">
          <MonthNavigator currentMonth={currentMonth} />
        </div>
      </div>

      {/* Class cards */}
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
            <p className="text-sm">No classes assigned yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {classCards.map((cls) => (
              <Link key={cls._id} href={`/tutor/classes/${cls._id}`}>
                <div
                  className="rounded-2xl p-5 card-hover cursor-pointer"
                  style={{
                    background: "hsl(222 45% 10%)",
                    border: "1px solid hsl(var(--border))",
                  }}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center"
                      style={{ background: "rgba(98, 112, 243, 0.18)" }}
                    >
                      <BookOpen className="w-5 h-5 text-indigo-400" />
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-slate-100">
                        {fmt(cls.monthlyEarnings)}
                      </p>
                      <p className="text-xs text-slate-500">this month</p>
                    </div>
                  </div>

                  <h4 className="text-sm font-semibold text-slate-200 mb-1">{cls.title}</h4>
                  <p className="text-xs text-slate-500 mb-4">Student: {cls.studentName}</p>

                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 text-slate-500">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      {cls.approvedSessionCount} approved
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-500">
                      <Clock className="w-3.5 h-3.5 text-amber-400" />
                      {cls.totalSessionCount - cls.approvedSessionCount} pending
                    </div>
                    <span className="text-indigo-400 font-medium">
                      {fmt(cls.tutorPayPerSession)}/session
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
