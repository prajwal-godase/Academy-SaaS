import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import dbConnect from "@/lib/db"
import Session from "@/models/Session"
import ClassModel from "@/models/Class"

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

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { sessionId } = await params

  try {
    await dbConnect()
    const doc = await Session.findById(sessionId).lean()
    if (!doc) return NextResponse.json({ error: "Not found" }, { status: 404 })
    return NextResponse.json(serializeSession(doc as Record<string, unknown>))
  } catch (err) {
    console.error("GET /api/sessions/[sessionId]:", err)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  const session = await auth()
  if (!session || session.user.role !== "tutor") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { sessionId } = await params

  try {
    const body = await req.json()
    await dbConnect()

    const doc = await Session.findById(sessionId)
    if (!doc) return NextResponse.json({ error: "Not found" }, { status: 404 })

    // Only tutor who created it can edit
    if (doc.createdBy.toString() !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    // Can only edit pending sessions
    if (doc.status === "approved" && !body.isArchived) {
      return NextResponse.json(
        { error: "Cannot edit an approved session" },
        { status: 400 }
      )
    }

    const updated = await Session.findByIdAndUpdate(sessionId, body, { new: true }).lean()
    return NextResponse.json(serializeSession(updated as Record<string, unknown>))
  } catch (err) {
    console.error("PATCH /api/sessions/[sessionId]:", err)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  const session = await auth()
  if (!session || session.user.role !== "tutor") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { sessionId } = await params

  try {
    await dbConnect()

    const doc = await Session.findById(sessionId)
    if (!doc) return NextResponse.json({ error: "Not found" }, { status: 404 })

    if (doc.createdBy.toString() !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }
    if (doc.status === "approved") {
      return NextResponse.json(
        { error: "Cannot delete an approved session" },
        { status: 400 }
      )
    }

    // Soft delete
    doc.isArchived = true
    await doc.save()

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error("DELETE /api/sessions/[sessionId]:", err)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

