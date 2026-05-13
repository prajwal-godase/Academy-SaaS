import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import dbConnect from "@/lib/db"
import ClassModel from "@/models/Class"

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ classId: string }> }
) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { classId } = await params

  try {
    await dbConnect()
    const cls = await ClassModel.findById(classId)
      .populate("studentId", "name email")
      .populate("tutorId", "name email")

    if (!cls) return NextResponse.json({ error: "Not found" }, { status: 404 })

    // Check ownership for non-admin
    if (
      session.user.role === "tutor" &&
      cls.tutorId._id.toString() !== session.user.id
    ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }
    if (
      session.user.role === "student" &&
      cls.studentId._id.toString() !== session.user.id
    ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const obj = cls.toObject()
    if (session.user.role !== "admin") {
      delete obj.adminCommissionPerSession
    }

    return NextResponse.json(obj)
  } catch (err) {
    console.error("GET /api/classes/[classId]:", err)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ classId: string }> }
) {
  const session = await auth()
  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { classId } = await params

  try {
    const body = await req.json()
    await dbConnect()

    const cls = await ClassModel.findByIdAndUpdate(classId, body, { new: true })
    if (!cls) return NextResponse.json({ error: "Not found" }, { status: 404 })

    return NextResponse.json(cls)
  } catch (err) {
    console.error("PATCH /api/classes/[classId]:", err)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
