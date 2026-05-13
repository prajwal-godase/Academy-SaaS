"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2, CalendarPlus } from "lucide-react"
import { toast } from "sonner"

interface CreateSessionModalProps {
  classId: string
  open: boolean
  onClose: () => void
  onCreated: () => void
  editSession?: {
    _id: string
    title: string
    date: string
    time: string
    durationMinutes: number
  } | null
}

export default function CreateSessionModal({
  classId,
  open,
  onClose,
  onCreated,
  editSession,
}: CreateSessionModalProps) {
  const [title, setTitle] = useState(editSession?.title ?? "")
  const [date, setDate] = useState(
    editSession?.date ? new Date(editSession.date).toISOString().split("T")[0] : ""
  )
  const [time, setTime] = useState(editSession?.time ?? "")
  const [duration, setDuration] = useState(
    editSession?.durationMinutes?.toString() ?? "60"
  )
  const [loading, setLoading] = useState(false)

  // Reset when modal opens/closes or editSession changes
  const reset = () => {
    setTitle(editSession?.title ?? "")
    setDate(editSession?.date ? new Date(editSession.date).toISOString().split("T")[0] : "")
    setTime(editSession?.time ?? "")
    setDuration(editSession?.durationMinutes?.toString() ?? "60")
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      let res: Response

      if (editSession) {
        res = await fetch(`/api/sessions/${editSession._id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, date, time, durationMinutes: Number(duration) }),
        })
      } else {
        res = await fetch("/api/sessions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ classId, title, date, time, durationMinutes: Number(duration) }),
        })
      }

      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || "Failed to save session")
        return
      }

      toast.success(editSession ? "Session updated!" : "Session added!")
      reset()
      onCreated()
      onClose()
    } catch {
      toast.error("Something went wrong")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) { reset(); onClose() } }}>
      <DialogContent
        className="sm:max-w-md"
        style={{ background: "hsl(222 45% 10%)", border: "1px solid hsl(var(--border))" }}
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-slate-100">
            <CalendarPlus className="w-5 h-5 text-indigo-400" />
            {editSession ? "Edit Session" : "Add Session"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-2">
            <Label htmlFor="session-title">Session Title / Description</Label>
            <Input
              id="session-title"
              placeholder="e.g. Introduction to Algebra"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              style={{ background: "rgba(255,255,255,0.05)", borderColor: "rgba(255,255,255,0.1)" }}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="session-date">Date</Label>
              <Input
                id="session-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                style={{ background: "rgba(255,255,255,0.05)", borderColor: "rgba(255,255,255,0.1)" }}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="session-time">Time</Label>
              <Input
                id="session-time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                required
                style={{ background: "rgba(255,255,255,0.05)", borderColor: "rgba(255,255,255,0.1)" }}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="session-duration">Duration (minutes)</Label>
            <Input
              id="session-duration"
              type="number"
              min="15"
              step="15"
              placeholder="60"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              required
              style={{ background: "rgba(255,255,255,0.05)", borderColor: "rgba(255,255,255,0.1)" }}
            />
          </div>

          <DialogFooter className="mt-4">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              style={{
                background: "linear-gradient(135deg, hsl(235 80% 67%), hsl(270 80% 65%))",
              }}
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              {editSession ? "Update Session" : "Add Session"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
