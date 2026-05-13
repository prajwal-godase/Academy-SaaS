"use client"

import { ChevronLeft, ChevronRight, Calendar } from "lucide-react"
import { Button } from "@/components/ui/button"
import { getMonthLabel, addMonths } from "@/lib/utils"
import { useRouter, useSearchParams, usePathname } from "next/navigation"

interface MonthNavigatorProps {
  currentMonth: string // "YYYY-MM"
  paramName?: string
}

export default function MonthNavigator({
  currentMonth,
  paramName = "month",
}: MonthNavigatorProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const navigate = (delta: number) => {
    const newMonth = addMonths(currentMonth, delta)
    const params = new URLSearchParams(searchParams.toString())
    params.set(paramName, newMonth)
    router.push(`${pathname}?${params.toString()}`)
  }

  return (
    <div
      className="flex items-center gap-2 rounded-xl px-4 py-2"
      style={{
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.08)",
      }}
    >
      <Button
        variant="ghost"
        size="icon"
        className="h-7 w-7 text-slate-400 hover:text-slate-200"
        onClick={() => navigate(-1)}
        id="month-prev"
      >
        <ChevronLeft className="w-4 h-4" />
      </Button>
      <div className="flex items-center gap-2 min-w-[140px] justify-center">
        <Calendar className="w-4 h-4 text-indigo-400" />
        <span className="text-sm font-semibold text-slate-200">
          {getMonthLabel(currentMonth)}
        </span>
      </div>
      <Button
        variant="ghost"
        size="icon"
        className="h-7 w-7 text-slate-400 hover:text-slate-200"
        onClick={() => navigate(1)}
        id="month-next"
      >
        <ChevronRight className="w-4 h-4" />
      </Button>
    </div>
  )
}
