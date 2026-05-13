"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, UserPlus } from "lucide-react"
import { toast } from "sonner"

interface CreateUserModalProps {
  open: boolean
  onClose: () => void
  onCreated: () => void
  defaultRole?: "tutor" | "student"
}

export default function CreateUserModal({
  open,
  onClose,
  onCreated,
  defaultRole = "student",
}: CreateUserModalProps) {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [role, setRole] = useState<"tutor" | "student">(defaultRole)
  const [loading, setLoading] = useState(false)

  const reset = () => {
    setName("")
    setEmail("")
    setPassword("")
    setRole(defaultRole)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || "Failed to create user")
        return
      }
      toast.success(`${role === "tutor" ? "Tutor" : "Student"} created successfully!`)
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
        className="sm:max-w-md"
        style={{ background: "hsl(222 45% 10%)", border: "1px solid hsl(var(--border))" }}
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-slate-100">
            <UserPlus className="w-5 h-5 text-indigo-400" />
            Add New User
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          {/* Role toggle */}
          <div className="flex rounded-xl overflow-hidden border border-white/10 p-1 gap-1">
            {(["student", "tutor"] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className={`flex-1 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  role === r
                    ? "text-white"
                    : "text-slate-400 hover:text-slate-200"
                }`}
                style={
                  role === r
                    ? {
                        background:
                          "linear-gradient(135deg, hsl(235 80% 67%), hsl(270 80% 65%))",
                      }
                    : {}
                }
              >
                {r.charAt(0).toUpperCase() + r.slice(1)}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <Label htmlFor="create-user-name">Full Name</Label>
            <Input
              id="create-user-name"
              placeholder="Jane Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              style={{ background: "rgba(255,255,255,0.05)", borderColor: "rgba(255,255,255,0.1)" }}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="create-user-email">Email</Label>
            <Input
              id="create-user-email"
              type="email"
              placeholder="jane@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{ background: "rgba(255,255,255,0.05)", borderColor: "rgba(255,255,255,0.1)" }}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="create-user-password">Password</Label>
            <Input
              id="create-user-password"
              type="password"
              placeholder="Minimum 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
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
              Create {role.charAt(0).toUpperCase() + role.slice(1)}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
