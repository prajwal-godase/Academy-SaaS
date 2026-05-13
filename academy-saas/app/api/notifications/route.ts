import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import dbConnect from "@/lib/db"
import Notification from "@/models/Notification"

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  try {
    await dbConnect()
    const notifications = await Notification.find({
      recipientId: session.user.id,
    })
      .sort({ createdAt: -1 })
      .limit(30)
      .lean()

    const serialized = notifications.map((n) => ({
      _id: n._id.toString(),
      recipientId: n.recipientId.toString(),
      message: n.message,
      link: n.link ?? null,
      isRead: n.isRead,
      createdAt: n.createdAt instanceof Date ? n.createdAt.toISOString() : n.createdAt,
    }))

    return NextResponse.json(serialized)
  } catch (err) {
    console.error("GET /api/notifications:", err)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  try {
    const body = await req.json()
    await dbConnect()

    if (body.all) {
      await Notification.updateMany(
        { recipientId: session.user.id, isRead: false },
        { $set: { isRead: true } }
      )
    } else if (body.ids && Array.isArray(body.ids)) {
      await Notification.updateMany(
        { _id: { $in: body.ids }, recipientId: session.user.id },
        { $set: { isRead: true } }
      )
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error("PATCH /api/notifications:", err)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
