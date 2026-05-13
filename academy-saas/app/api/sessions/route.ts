import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import dbConnect from "@/lib/db"
import Session from "@/models/Session"
import ClassModel from "@/models/Class"
import Notification from "@/models/Notification"

function serializeSession(s: Record<string, unknown>) {
  return {
    _id: (s._id as { toString(): string }).toString(),
    classId: (s.classId as { toString(): string }).toString(),
    title: s.title,
    date: s.date instanceof Date ? s.date.toISOString() : s.date,
    time: s.time,
    durationMinutes: s.durationMinutes,
    status: s.status,
    createdBy: (s.createdBy as { toString(): string }).toString(),
    approvedAt: s.approvedAt instanceof Date ? s.approvedAt.toISOString() : (s.approvedAt ?? null),
    isArchived: s.isArchived,
  }
}

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  try {
    await dbConnect()
    const { searchParams } = new URL(req.url)
    const classId = searchParams.get("classId")
    const month = searchParams.get("month") // "YYYY-MM"

    const query: Record<string, unknown> = { isArchived: false }
    if (classId) query.classId = classId
    if (month) {
      const [year, mon] = month.split("-").map(Number)
      const start = new Date(year, mon - 1, 1)
      const end = new Date(year, mon, 1)
      query.date = { $gte: start, $lt: end }
    }

    const sessions = await Session.find(query).sort({ date: -1, time: -1 }).lean()
    return NextResponse.json(sessions.map((s) => serializeSession(s as Record<string, unknown>)))
  } catch (err) {
    console.error("GET /api/sessions:", err)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session || session.user.role !== "tutor") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const body = await req.json()
    const { classId, title, date, time, durationMinutes } = body

    if (!classId || !title || !date || !time || !durationMinutes) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    await dbConnect()

    // Verify tutor owns the class
    const cls = await ClassModel.findById(classId)
    if (!cls || cls.tutorId.toString() !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const newSession = await Session.create({
      classId,
      title,
      date: new Date(date),
      time,
      durationMinutes: Number(durationMinutes),
      status: "pending",
      createdBy: session.user.id,
    })

    // Notify student (fire and forget)
    Notification.create({
      recipientId: cls.studentId,
      message: `New session added in ${cls.title}: ${title}`,
      link: `/student/classes/${classId}`,
    }).catch(() => {})

    return NextResponse.json(serializeSession(newSession.toObject() as Record<string, unknown>), { status: 201 })
  } catch (err) {
    console.error("POST /api/sessions:", err)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

