import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import dbConnect from "@/lib/db"
import ClassModel from "@/models/Class"
import User from "@/models/User"
import Notification from "@/models/Notification"
import Settings from "@/models/Settings"

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  try {
    await dbConnect()
    const { searchParams } = new URL(req.url)
    const tutorId = searchParams.get("tutorId")
    const studentId = searchParams.get("studentId")
    const includeArchived = searchParams.get("includeArchived") === "true"

    const query: Record<string, unknown> = {}
    if (!includeArchived) query.isArchived = false

    // Scope results by role
    if (session.user.role === "tutor") {
      query.tutorId = session.user.id
    } else if (session.user.role === "student") {
      query.studentId = session.user.id
    } else {
      // admin filters
      if (tutorId) query.tutorId = tutorId
      if (studentId) query.studentId = studentId
    }

    const classes = await ClassModel.find(query)
      .populate("studentId", "name email")
      .populate("tutorId", "name email")
      .sort({ createdAt: -1 })
      .lean()

    const serialized = classes.map((c) => {
      const base = {
        ...c,
        _id: c._id.toString(),
        studentId: c.studentId
          ? { ...(c.studentId as Record<string, unknown>), _id: (c.studentId as Record<string, unknown>)._id?.toString() }
          : c.studentId,
        tutorId: c.tutorId
          ? { ...(c.tutorId as Record<string, unknown>), _id: (c.tutorId as Record<string, unknown>)._id?.toString() }
          : c.tutorId,
        createdAt: c.createdAt.toISOString(),
        updatedAt: c.updatedAt?.toISOString() ?? null,
      }
      if (session.user.role !== "admin") {
        const { adminCommissionPerSession: _omit, ...rest } = base as typeof base & { adminCommissionPerSession?: unknown }
        void _omit
        return rest
      }
      return base
    })

    return NextResponse.json(serialized)
  } catch (err) {
    console.error("GET /api/classes:", err)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const body = await req.json()
    const {
      title,
      studentId,
      tutorId,
      studentFeePerSession,
      tutorPayPerSession,
      adminCommissionPerSession,
    } = body

    if (!title || !studentId || !tutorId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    await dbConnect()

    // Get current currency from settings
    const settings = await Settings.findOne()
    const currency = settings?.currency ?? "INR"

    const newClass = await ClassModel.create({
      title,
      studentId,
      tutorId,
      studentFeePerSession: Number(studentFeePerSession),
      tutorPayPerSession: Number(tutorPayPerSession),
      adminCommissionPerSession: Number(adminCommissionPerSession),
      currency,
    })

    // Send notifications (fire and forget)
    const notifs = [
      {
        recipientId: tutorId,
        message: `You have been assigned to class: ${title}`,
        link: `/tutor/classes/${newClass._id}`,
      },
      {
        recipientId: studentId,
        message: `You have been enrolled in class: ${title}`,
        link: `/student/classes/${newClass._id}`,
      },
    ]
    Notification.insertMany(notifs).catch(() => {})

    return NextResponse.json({ _id: newClass._id.toString(), title: newClass.title }, { status: 201 })
  } catch (err) {
    console.error("POST /api/classes:", err)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
