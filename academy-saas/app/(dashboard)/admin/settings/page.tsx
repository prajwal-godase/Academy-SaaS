import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import dbConnect from "@/lib/db"
import Settings from "@/models/Settings"
import TopBar from "@/components/shared/TopBar"
import SettingsPageClient from "./SettingsPageClient"

export default async function AdminSettingsPage() {
  const session = await auth()
  if (!session || session.user.role !== "admin") redirect("/login")

  await dbConnect()
  const settings = await Settings.findOne().lean()

  const initial = settings
    ? {
        currency: (settings as { currency: string }).currency,
        currencySymbol: (settings as { currencySymbol: string }).currencySymbol,
        academyName: (settings as { academyName: string }).academyName,
      }
    : { currency: "INR", currencySymbol: "₹", academyName: "Mentoring Academy" }

  return (
    <div className="flex flex-col h-full">
      <TopBar title="Settings" subtitle="Configure your academy" />
      <SettingsPageClient initial={initial} />
    </div>
  )
}
