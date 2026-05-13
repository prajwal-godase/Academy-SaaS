"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { signOut } from "next-auth/react"
import { cn } from "@/lib/utils"
import {
  GraduationCap,
  LayoutDashboard,
  Users,
  BookOpen,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Briefcase,
} from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"

interface NavItem {
  label: string
  href: string
  icon: React.ElementType
}

interface SidebarProps {
  role: "admin" | "tutor" | "student"
  userName: string
}

const NAV_ITEMS: Record<string, NavItem[]> = {
  admin: [
    { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { label: "Students", href: "/admin/students", icon: Users },
    { label: "Tutors", href: "/admin/tutors", icon: Briefcase },
    { label: "Classes", href: "/admin/classes", icon: BookOpen },
    { label: "Settings", href: "/admin/settings", icon: Settings },
  ],
  tutor: [
    { label: "Dashboard", href: "/tutor", icon: LayoutDashboard },
    { label: "My Classes", href: "/tutor/classes", icon: BookOpen },
  ],
  student: [
    { label: "Dashboard", href: "/student", icon: LayoutDashboard },
    { label: "My Classes", href: "/student/classes", icon: BookOpen },
  ],
}

const ROLE_COLORS: Record<string, string> = {
  admin: "from-indigo-500 to-purple-600",
  tutor: "from-emerald-500 to-teal-600",
  student: "from-orange-500 to-amber-600",
}

const ROLE_LABELS: Record<string, string> = {
  admin: "Administrator",
  tutor: "Tutor",
  student: "Student",
}

export default function Sidebar({ role, userName }: SidebarProps) {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)
  const items = NAV_ITEMS[role] || []

  return (
    <aside
      className={cn(
        "relative h-screen flex flex-col transition-all duration-300 shrink-0",
        collapsed ? "w-[72px]" : "w-64"
      )}
      style={{
        background: "hsl(222 45% 9%)",
        borderRight: "1px solid hsl(var(--border))",
      }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 overflow-hidden">
        <div
          className={cn(
            "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
            `bg-gradient-to-br ${ROLE_COLORS[role]}`
          )}
          style={{ boxShadow: "0 4px 16px rgba(98, 112, 243, 0.35)" }}
        >
          <GraduationCap className="w-5 h-5 text-white" />
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <p className="text-sm font-bold text-white leading-none truncate">
              Academy
            </p>
            <p className="text-xs text-slate-400 mt-0.5 truncate">
              {ROLE_LABELS[role]}
            </p>
          </div>
        )}
      </div>

      {/* Divider */}
      <div className="mx-3 h-px bg-white/[0.06] mb-3" />

      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        {items.map((item) => {
          const Icon = item.icon
          const isActive =
            item.href === `/${role}`
              ? pathname === item.href
              : pathname.startsWith(item.href)

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "sidebar-item flex items-center gap-3 px-3 py-2.5 text-sm font-medium",
                isActive
                  ? "active text-indigo-300"
                  : "text-slate-400 hover:text-slate-200"
              )}
              title={collapsed ? item.label : undefined}
            >
              <Icon className="w-5 h-5 shrink-0" />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </Link>
          )
        })}
      </nav>

      {/* Divider */}
      <div className="mx-3 h-px bg-white/[0.06] mt-3" />

      {/* User + logout */}
      <div className="p-3">
        <div
          className={cn(
            "flex items-center gap-3 px-3 py-2 rounded-xl mb-1",
            "bg-white/[0.04]"
          )}
        >
          <div
            className={cn(
              "w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold text-white",
              `bg-gradient-to-br ${ROLE_COLORS[role]}`
            )}
          >
            {userName.charAt(0).toUpperCase()}
          </div>
          {!collapsed && (
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-slate-200 truncate">
                {userName}
              </p>
              <p className="text-xs text-slate-500 capitalize">{role}</p>
            </div>
          )}
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start gap-3 px-3 text-slate-400 hover:text-red-400 hover:bg-red-500/10 mt-1"
          onClick={() => signOut({ callbackUrl: "/login" })}
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!collapsed && "Sign Out"}
        </Button>
      </div>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-20 w-6 h-6 rounded-full flex items-center justify-center text-slate-400 hover:text-white transition-colors z-10"
        style={{
          background: "hsl(222 45% 12%)",
          border: "1px solid hsl(var(--border))",
        }}
      >
        {collapsed ? (
          <ChevronRight className="w-3.5 h-3.5" />
        ) : (
          <ChevronLeft className="w-3.5 h-3.5" />
        )}
      </button>
    </aside>
  )
}
