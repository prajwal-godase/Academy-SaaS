import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import dbConnect from "@/lib/db"
import Session from "@/models/Session"
import ClassModel from "@/models/Class"
import Notification from "@/models/Notification"

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  const authSession = await auth()
  if (!authSession || authSession.user.role !== "student") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { sessionId } = await params

  try {
    await dbConnect()

    const doc = await Session.findById(sessionId)
    if (!doc) return NextResponse.json({ error: "Not found" }, { status: 404 })
    if (doc.status !== "pending") {
      return NextResponse.json({ error: "Session already approved" }, { status: 400 })
    }

    // Verify student is enrolled in this class
    const cls = await ClassModel.findById(doc.classId)
    if (!cls || cls.studentId.toString() !== authSession.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    doc.status = "approved"
    doc.approvedAt = new Date()
    await doc.save()

    // Notify tutor (fire and forget)
    Notification.create({
      recipientId: cls.tutorId,
      message: `Session approved: ${doc.title} in ${cls.title}`,
      link: `/tutor/classes/${cls._id}`,
    }).catch(() => {})

    return NextResponse.json({
      _id: doc._id.toString(),
      classId: doc.classId.toString(),
      title: doc.title,
      date: doc.date.toISOString(),
      time: doc.time,
      status: doc.status,
      approvedAt: doc.approvedAt.toISOString(),
    })
  } catch (err) {
    console.error("PATCH /api/sessions/[sessionId]/approve:", err)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
