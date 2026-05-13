import { auth } from "@/lib/auth"
import NotificationBell from "@/components/shared/NotificationBell"
import { Menu } from "lucide-react"

interface TopBarProps {
  title: string
  subtitle?: string
}

export default async function TopBar({ title, subtitle }: TopBarProps) {
  const session = await auth()

  return (
    <header
      className="h-16 flex items-center justify-between px-6"
      style={{
        background: "hsl(222 45% 9%)",
        borderBottom: "1px solid hsl(var(--border))",
      }}
    >
      <div>
        <h2 className="text-base font-semibold text-slate-100">{title}</h2>
        {subtitle && (
          <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
        )}
      </div>
      <div className="flex items-center gap-3">
        <NotificationBell />
        <div
          className="w-px h-6 mx-1"
          style={{ background: "rgba(255,255,255,0.08)" }}
        />
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white"
            style={{
              background: "linear-gradient(135deg, hsl(235 80% 67%), hsl(270 80% 65%))",
            }}
          >
            {session?.user?.name?.charAt(0)?.toUpperCase() ?? "U"}
          </div>
          <div className="hidden sm:block">
            <p className="text-xs font-medium text-slate-200">{session?.user?.name}</p>
            <p className="text-xs text-slate-500 capitalize">{session?.user?.role}</p>
          </div>
        </div>
      </div>
    </header>
  )
}
