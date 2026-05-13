"use client"

import { useState } from "react"
import { Plus, BookOpen, Archive, ArchiveRestore } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import CreateClassModal from "@/components/admin/CreateClassModal"
import { formatCurrency, formatDate } from "@/lib/utils"
import { toast } from "sonner"
import { useRouter } from "next/navigation"

interface ClassData {
  _id: string
  title: string
  studentId: { _id: string; name: string; email: string }
  tutorId: { _id: string; name: string; email: string }
  studentFeePerSession: number
  tutorPayPerSession: number
  adminCommissionPerSession: number
  isArchived: boolean
  createdAt: string
}

interface ClassesPageClientProps {
  classes: ClassData[]
  settings: { currency: string; currencySymbol: string }
}

export default function ClassesPageClient({ classes, settings }: ClassesPageClientProps) {
  const [showCreateClass, setShowCreateClass] = useState(false)
  const [filter, setFilter] = useState<"active" | "archived" | "all">("active")
  const router = useRouter()

  const fmt = (n: number) => formatCurrency(n, settings.currencySymbol, settings.currency)

  const filtered = classes.filter((cls) => {
    if (filter === "active") return !cls.isArchived
    if (filter === "archived") return cls.isArchived
    return true
  })

  const toggleArchive = async (cls: ClassData) => {
    const res = await fetch(`/api/classes/${cls._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isArchived: !cls.isArchived }),
    })
    if (res.ok) {
      toast.success(cls.isArchived ? "Class restored" : "Class archived")
      router.refresh()
    } else {
      toast.error("Failed to update class")
    }
  }

  return (
    <div className="flex-1 p-6 space-y-5 animate-fade-up">
      <div className="flex items-center justify-between">
        {/* Filter tabs */}
        <div
          className="flex rounded-xl overflow-hidden p-1 gap-1"
          style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}
        >
          {(["active", "archived", "all"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium capitalize transition-all ${
                filter === f ? "text-white" : "text-slate-400 hover:text-slate-200"
              }`}
              style={
                filter === f
                  ? { background: "linear-gradient(135deg, hsl(235 80% 67%), hsl(270 80% 65%))" }
                  : {}
              }
            >
              {f}
            </button>
          ))}
        </div>

        <Button
          id="admin-create-class-btn"
          size="sm"
          className="gap-2"
          style={{ background: "linear-gradient(135deg, hsl(235 80% 67%), hsl(270 80% 65%))" }}
          onClick={() => setShowCreateClass(true)}
        >
          <Plus className="w-4 h-4" />
          New Class
        </Button>
      </div>

      <div
        className="rounded-2xl overflow-hidden"
        style={{ border: "1px solid hsl(var(--border))", background: "hsl(222 45% 10%)" }}
      >
        <div
          className="grid grid-cols-5 px-5 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider"
          style={{ borderBottom: "1px solid hsl(var(--border))" }}
        >
          <div className="col-span-2">Class</div>
          <div>Student Fee</div>
          <div>Tutor Pay</div>
          <div className="text-right">Actions</div>
        </div>

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-slate-500">
            <BookOpen className="w-10 h-10 mb-3 opacity-30" />
            <p className="text-sm">No {filter === "all" ? "" : filter} classes</p>
          </div>
        ) : (
          filtered.map((cls) => (
            <div
              key={cls._id}
              className={`grid grid-cols-5 px-5 py-4 items-center transition-colors hover:bg-white/[0.02] ${
                cls.isArchived ? "opacity-50" : ""
              }`}
              style={{ borderBottom: "1px solid hsl(var(--border) / 0.5)" }}
            >
              <div className="col-span-2">
                <div className="flex items-center gap-3">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                    style={{ background: "rgba(98, 112, 243, 0.2)" }}
                  >
                    <BookOpen className="w-4 h-4 text-indigo-400" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-slate-200">{cls.title}</p>
                      {cls.isArchived && (
                        <Badge variant="secondary" className="text-xs px-1.5 py-0 badge-archived">
                          Archived
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">
                      {cls.studentId.name} ↔ {cls.tutorId.name} • {formatDate(cls.createdAt)}
                    </p>
                  </div>
                </div>
              </div>
              <div className="text-sm font-medium text-slate-300">{fmt(cls.studentFeePerSession)}</div>
              <div className="text-sm font-medium text-slate-300">{fmt(cls.tutorPayPerSession)}</div>
              <div className="flex justify-end">
                <Button
                  variant="ghost"
                  size="sm"
                  className={`gap-1.5 text-xs ${
                    cls.isArchived
                      ? "text-emerald-400 hover:text-emerald-300"
                      : "text-slate-400 hover:text-red-400"
                  }`}
                  onClick={() => toggleArchive(cls)}
                >
                  {cls.isArchived ? (
                    <>
                      <ArchiveRestore className="w-3.5 h-3.5" />
                      Restore
                    </>
                  ) : (
                    <>
                      <Archive className="w-3.5 h-3.5" />
                      Archive
                    </>
                  )}
                </Button>
              </div>
            </div>
          ))
        )}
      </div>

      <CreateClassModal
        open={showCreateClass}
        onClose={() => setShowCreateClass(false)}
        onCreated={() => router.refresh()}
      />
    </div>
  )
}
