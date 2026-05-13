import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import dbConnect from "@/lib/db"
import User from "@/models/User"
import bcrypt from "bcryptjs"

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const body = await req.json()
    const { name, email, password, role } = body

    if (!name || !email || !password || !["tutor", "student"].includes(role)) {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
    }

    await dbConnect()

    const existing = await User.findOne({ email })
    if (existing) {
      return NextResponse.json({ error: "Email already in use" }, { status: 409 })
    }

    const passwordHash = await bcrypt.hash(password, 12)
    const user = await User.create({ name, email, passwordHash, role })

    return NextResponse.json(
      { _id: user._id.toString(), name: user.name, email: user.email, role: user.role },
      { status: 201 }
    )
  } catch (err) {
    console.error("POST /api/users:", err)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    await dbConnect()
    const { searchParams } = new URL(req.url)
    const role = searchParams.get("role")
    
    const query: Record<string, unknown> = { isArchived: false }
    if (role) query.role = role

    const users = await User.find(query).select("-passwordHash").sort({ createdAt: -1 }).lean()
    const serialized = users.map((u) => ({
      _id: u._id.toString(),
      name: u.name,
      email: u.email,
      role: u.role,
      createdAt: u.createdAt.toISOString(),
    }))
    return NextResponse.json(serialized)
  } catch (err) {
    console.error("GET /api/users:", err)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
