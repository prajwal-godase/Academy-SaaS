"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { CheckCircle2, Clock, Loader2 } from "lucide-react"
import { toast } from "sonner"

interface PaymentStatusButtonProps {
  classId: string
  month: string
  type: "student" | "tutor"
  targetUserId: string
  totalAmount: number
  isPaid: boolean
  paymentId?: string
  onToggled?: () => void
}

export default function PaymentStatusButton({
  classId,
  month,
  type,
  targetUserId,
  totalAmount,
  isPaid: initialIsPaid,
  onToggled,
}: PaymentStatusButtonProps) {
  const [isPaid, setIsPaid] = useState(initialIsPaid)
  const [loading, setLoading] = useState(false)

  const handleToggle = async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/payments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          classId,
          month,
          type,
          targetUserId,
          totalAmount,
          isPaid: !isPaid,
        }),
      })
      if (!res.ok) {
        toast.error("Failed to update payment status")
        return
      }
      const newState = !isPaid
      setIsPaid(newState)
      toast.success(newState ? "Marked as paid ✓" : "Marked as unpaid")
      onToggled?.()
    } catch {
      toast.error("Something went wrong")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleToggle}
      disabled={loading}
      className={`h-7 px-3 text-xs font-medium gap-1.5 rounded-lg transition-all ${
        isPaid
          ? "text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10"
          : "text-slate-400 hover:text-slate-200 hover:bg-white/[0.06]"
      }`}
    >
      {loading ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
      ) : isPaid ? (
        <CheckCircle2 className="w-3.5 h-3.5" />
      ) : (
        <Clock className="w-3.5 h-3.5" />
      )}
      {isPaid ? "Paid" : "Mark as Paid"}
    </Button>
  )
}
