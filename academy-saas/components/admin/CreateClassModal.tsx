"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, BookOpen } from "lucide-react"
import { toast } from "sonner"

interface User {
  _id: string
  name: string
  email: string
}

interface CreateClassModalProps {
  open: boolean
  onClose: () => void
  onCreated: () => void
  prefillTutorId?: string
}

export default function CreateClassModal({
  open,
  onClose,
  onCreated,
  prefillTutorId,
}: CreateClassModalProps) {
  const [title, setTitle] = useState("")
  const [studentId, setStudentId] = useState("")
  const [tutorId, setTutorId] = useState(prefillTutorId ?? "")
  const [studentFeePerSession, setStudentFeePerSession] = useState("")
  const [tutorPayPerSession, setTutorPayPerSession] = useState("")
  const [adminCommissionPerSession, setAdminCommissionPerSession] = useState("")
  const [students, setStudents] = useState<User[]>([])
  const [tutors, setTutors] = useState<User[]>([])
  const [loading, setLoading] = useState(false)
  const [loadingUsers, setLoadingUsers] = useState(false)

  useEffect(() => {
    if (open) {
      setLoadingUsers(true)
      Promise.all([
        fetch("/api/users?role=student").then((r) => r.json()),
        fetch("/api/users?role=tutor").then((r) => r.json()),
      ])
        .then(([s, t]) => {
          setStudents(s)
          setTutors(t)
          if (prefillTutorId) setTutorId(prefillTutorId)
        })
        .finally(() => setLoadingUsers(false))
    }
  }, [open, prefillTutorId])

  const reset = () => {
    setTitle("")
    setStudentId("")
    setTutorId(prefillTutorId ?? "")
    setStudentFeePerSession("")
    setTutorPayPerSession("")
    setAdminCommissionPerSession("")
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch("/api/classes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          studentId,
          tutorId,
          studentFeePerSession: Number(studentFeePerSession),
          tutorPayPerSession: Number(tutorPayPerSession),
          adminCommissionPerSession: Number(adminCommissionPerSession),
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || "Failed to create class")
        return
      }
      toast.success("Class created successfully!")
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
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        className="sm:max-w-lg"
        style={{ background: "hsl(222 45% 10%)", border: "1px solid hsl(var(--border))" }}
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-slate-100">
            <BookOpen className="w-5 h-5 text-indigo-400" />
            Create New Class
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-2">
            <Label htmlFor="class-title">Class Title</Label>
            <Input
              id="class-title"
              placeholder="e.g. Mathematics Grade 10"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              style={{ background: "rgba(255,255,255,0.05)", borderColor: "rgba(255,255,255,0.1)" }}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Student</Label>
              <Select value={studentId} onValueChange={(v) => v && setStudentId(v)} required>
                <SelectTrigger
                  id="class-student"
                  style={{ background: "rgba(255,255,255,0.05)", borderColor: "rgba(255,255,255,0.1)" }}
                >
                  <SelectValue placeholder={loadingUsers ? "Loading..." : "Select student"} />
                </SelectTrigger>
                <SelectContent style={{ background: "hsl(222 45% 12%)" }}>
                  {students.map((s) => (
                    <SelectItem key={s._id} value={s._id}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Tutor</Label>
              <Select
                value={tutorId}
                onValueChange={(v) => v && setTutorId(v)}
                required
                disabled={!!prefillTutorId}
              >
                <SelectTrigger
                  id="class-tutor"
                  style={{ background: "rgba(255,255,255,0.05)", borderColor: "rgba(255,255,255,0.1)" }}
                >
                  <SelectValue placeholder={loadingUsers ? "Loading..." : "Select tutor"} />
                </SelectTrigger>
                <SelectContent style={{ background: "hsl(222 45% 12%)" }}>
                  {tutors.map((t) => (
                    <SelectItem key={t._id} value={t._id}>
                      {t.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-2">
              <Label htmlFor="student-fee">Student Fee / Session</Label>
              <Input
                id="student-fee"
                type="number"
                min="0"
                step="0.01"
                placeholder="0"
                value={studentFeePerSession}
                onChange={(e) => setStudentFeePerSession(e.target.value)}
                required
                style={{ background: "rgba(255,255,255,0.05)", borderColor: "rgba(255,255,255,0.1)" }}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tutor-pay">Tutor Pay / Session</Label>
              <Input
                id="tutor-pay"
                type="number"
                min="0"
                step="0.01"
                placeholder="0"
                value={tutorPayPerSession}
                onChange={(e) => setTutorPayPerSession(e.target.value)}
                required
                style={{ background: "rgba(255,255,255,0.05)", borderColor: "rgba(255,255,255,0.1)" }}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="admin-commission">Commission / Session</Label>
              <Input
                id="admin-commission"
                type="number"
                min="0"
                step="0.01"
                placeholder="0"
                value={adminCommissionPerSession}
                onChange={(e) => setAdminCommissionPerSession(e.target.value)}
                required
                style={{ background: "rgba(255,255,255,0.05)", borderColor: "rgba(255,255,255,0.1)" }}
              />
            </div>
          </div>

          <DialogFooter className="mt-4">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading || !studentId || !tutorId}
              style={{
                background: "linear-gradient(135deg, hsl(235 80% 67%), hsl(270 80% 65%))",
              }}
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              Create Class
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
