"use client"

import { useState } from "react"
import { Users, Briefcase, BookOpen, TrendingUp, DollarSign, Award, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { formatCurrency, getMonthLabel } from "@/lib/utils"
import CreateUserModal from "@/components/admin/CreateUserModal"
import CreateClassModal from "@/components/admin/CreateClassModal"
import Link from "next/link"

interface Stats {
  studentCount: number
  tutorCount: number
  activeClasses: number
  sessionCount: number
  totalFees: number
  totalPayouts: number
  totalCommission: number
  settings: { currency: string; currencySymbol: string; academyName: string }
}

interface AdminDashboardClientProps {
  stats: Stats
  currentMonth: string
}

export default function AdminDashboardClient({
  stats,
  currentMonth,
}: AdminDashboardClientProps) {
  const [showCreateUser, setShowCreateUser] = useState(false)
  const [showCreateClass, setShowCreateClass] = useState(false)
  const { currencySymbol, currency } = stats.settings
  const fmt = (n: number) => formatCurrency(n, currencySymbol, currency)

  const statCards = [
    {
      label: "Total Students",
      value: stats.studentCount,
      icon: Users,
      color: "from-blue-500/20 to-indigo-500/20",
      iconColor: "text-blue-400",
      href: "/admin/students",
    },
    {
      label: "Total Tutors",
      value: stats.tutorCount,
      icon: Briefcase,
      color: "from-emerald-500/20 to-teal-500/20",
      iconColor: "text-emerald-400",
      href: "/admin/tutors",
    },
    {
      label: "Active Classes",
      value: stats.activeClasses,
      icon: BookOpen,
      color: "from-orange-500/20 to-amber-500/20",
      iconColor: "text-orange-400",
      href: "/admin/classes",
    },
    {
      label: "Sessions This Month",
      value: stats.sessionCount,
      icon: TrendingUp,
      color: "from-purple-500/20 to-pink-500/20",
      iconColor: "text-purple-400",
      href: null,
    },
  ]

  const financialCards = [
    {
      label: "Student Fees",
      value: fmt(stats.totalFees),
      icon: DollarSign,
      color: "text-blue-400",
    },
    {
      label: "Tutor Payouts",
      value: fmt(stats.totalPayouts),
      icon: DollarSign,
      color: "text-emerald-400",
    },
    {
      label: "Admin Commission",
      value: fmt(stats.totalCommission),
      icon: Award,
      color: "text-indigo-400",
    },
  ]

  return (
    <div className="flex-1 p-6 space-y-6 animate-fade-up">
      {/* Header actions */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-400">
            {getMonthLabel(currentMonth)} — Approved sessions only
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            id="admin-add-user-btn"
            size="sm"
            variant="outline"
            className="gap-2 border-white/10 hover:bg-white/[0.06]"
            onClick={() => setShowCreateUser(true)}
          >
            <Plus className="w-4 h-4" />
            Add User
          </Button>
          <Button
            id="admin-add-class-btn"
            size="sm"
            className="gap-2"
            style={{
              background: "linear-gradient(135deg, hsl(235 80% 67%), hsl(270 80% 65%))",
            }}
            onClick={() => setShowCreateClass(true)}
          >
            <Plus className="w-4 h-4" />
            New Class
          </Button>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon
          const content = (
            <div
              key={card.label}
              className={`stat-card rounded-2xl p-5 bg-gradient-to-br ${card.color} card-hover cursor-pointer`}
              style={{ border: "1px solid rgba(255,255,255,0.07)" }}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                    {card.label}
                  </p>
                  <p className="text-3xl font-bold text-slate-100 mt-2">{card.value}</p>
                </div>
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: "rgba(255,255,255,0.08)" }}
                >
                  <Icon className={`w-5 h-5 ${card.iconColor}`} />
                </div>
              </div>
            </div>
          )

          return card.href ? (
            <Link key={card.label} href={card.href}>
              {content}
            </Link>
          ) : (
            <div key={card.label}>{content}</div>
          )
        })}
      </div>

      {/* Financial summary */}
      <div>
        <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-3">
          Financial Summary — {getMonthLabel(currentMonth)}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {financialCards.map((card) => {
            const Icon = card.icon
            return (
              <div
                key={card.label}
                className="rounded-2xl p-5 glass"
                style={{ border: "1px solid rgba(255,255,255,0.07)" }}
              >
                <div className="flex items-center gap-3 mb-2">
                  <Icon className={`w-4 h-4 ${card.color}`} />
                  <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                    {card.label}
                  </span>
                </div>
                <p className="text-2xl font-bold text-slate-100">{card.value}</p>
              </div>
            )
          })}
        </div>
      </div>

      {/* Quick links */}
      <div>
        <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-3">
          Quick Navigation
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Manage Students", href: "/admin/students", icon: Users },
            { label: "Manage Tutors", href: "/admin/tutors", icon: Briefcase },
            { label: "All Classes", href: "/admin/classes", icon: BookOpen },
            { label: "Settings", href: "/admin/settings", icon: Award },
          ].map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-400 hover:text-slate-200 transition-all hover:bg-white/[0.05] group"
                style={{ border: "1px solid rgba(255,255,255,0.06)" }}
              >
                <Icon className="w-4 h-4 group-hover:text-indigo-400 transition-colors" />
                {item.label}
              </Link>
            )
          })}
        </div>
      </div>

      {/* Modals */}
      <CreateUserModal
        open={showCreateUser}
        onClose={() => setShowCreateUser(false)}
        onCreated={() => {}}
      />
      <CreateClassModal
        open={showCreateClass}
        onClose={() => setShowCreateClass(false)}
        onCreated={() => {}}
      />
    </div>
  )
}
