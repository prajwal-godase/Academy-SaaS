import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import dbConnect from "@/lib/db"
import ClassModel from "@/models/Class"
import Settings from "@/models/Settings"
import TopBar from "@/components/shared/TopBar"
import ClassesPageClient from "./ClassesPageClient"

export default async function AdminClassesPage() {
  const session = await auth()
  if (!session || session.user.role !== "admin") redirect("/login")

  await dbConnect()

  const [classes, rawSettings] = await Promise.all([
    ClassModel.find({})
      .populate("studentId", "name email")
      .populate("tutorId", "name email")
      .sort({ createdAt: -1 })
      .lean(),
    Settings.findOne().lean(),
  ])

  const settings = {
    currency: rawSettings?.currency ?? "INR",
    currencySymbol: rawSettings?.currencySymbol ?? "₹",
  }

  const serialized = classes.map((cls) => ({
    ...cls,
    _id: cls._id.toString(),
    studentId: {
      ...((cls.studentId as Record<string, unknown>) ?? {}),
      _id: (cls.studentId as Record<string, unknown>)?._id?.toString(),
    },
    tutorId: {
      ...((cls.tutorId as Record<string, unknown>) ?? {}),
      _id: (cls.tutorId as Record<string, unknown>)?._id?.toString(),
    },
    createdAt: cls.createdAt.toISOString(),
  }))

  return (
    <div className="flex flex-col h-full">
      <TopBar title="Classes" subtitle="All classes across the academy" />
      <ClassesPageClient
        classes={serialized}
        settings={settings}
      />
    </div>
  )
}
