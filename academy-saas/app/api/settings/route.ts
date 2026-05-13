import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import dbConnect from "@/lib/db"
import Settings from "@/models/Settings"

const DEFAULTS = { currency: "INR", currencySymbol: "₹", academyName: "Mentoring Academy" }

export async function GET() {
  try {
    await dbConnect()
    const s = await Settings.findOne().lean()
    return NextResponse.json(s ? {
      currency: s.currency ?? DEFAULTS.currency,
      currencySymbol: s.currencySymbol ?? DEFAULTS.currencySymbol,
      academyName: s.academyName ?? DEFAULTS.academyName,
    } : DEFAULTS)
  } catch (err) {
    console.error("GET /api/settings:", err)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  const session = await auth()
  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const body = await req.json()
    await dbConnect()

    const s = await Settings.findOneAndUpdate(
      {},
      { $set: body },
      { upsert: true, new: true }
    ).lean()

    return NextResponse.json(s ? {
      currency: s.currency ?? DEFAULTS.currency,
      currencySymbol: s.currencySymbol ?? DEFAULTS.currencySymbol,
      academyName: s.academyName ?? DEFAULTS.academyName,
    } : DEFAULTS)
  } catch (err) {
    console.error("PATCH /api/settings:", err)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
