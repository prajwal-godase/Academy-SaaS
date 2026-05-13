import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import dbConnect from "@/lib/db"
import Payment from "@/models/Payment"

function serializePayment(p: Record<string, unknown>) {
  return {
    _id: (p._id as { toString(): string }).toString(),
    classId: (p.classId as { toString(): string }).toString(),
    month: p.month,
    type: p.type,
    targetUserId: p.targetUserId ? (p.targetUserId as { toString(): string }).toString() : null,
    totalAmount: p.totalAmount,
    isPaid: p.isPaid,
    markedPaidAt: p.markedPaidAt instanceof Date ? p.markedPaidAt.toISOString() : (p.markedPaidAt ?? null),
    markedPaidBy: p.markedPaidBy ? (p.markedPaidBy as { toString(): string }).toString() : null,
  }
}

export async function PATCH(req: NextRequest) {
  const session = await auth()
  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const body = await req.json()
    const { classId, month, type, targetUserId, totalAmount, isPaid } = body

    if (!classId || !month || !type || !targetUserId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    await dbConnect()

    const payment = await Payment.findOneAndUpdate(
      { classId, month, type },
      {
        $set: {
          targetUserId,
          totalAmount: Number(totalAmount),
          isPaid: Boolean(isPaid),
          markedPaidAt: isPaid ? new Date() : null,
          markedPaidBy: isPaid ? session.user.id : null,
        },
      },
      { upsert: true, new: true }
    ).lean()

    return NextResponse.json(serializePayment(payment as Record<string, unknown>))
  } catch (err) {
    console.error("PATCH /api/payments:", err)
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
    const classId = searchParams.get("classId")
    const month = searchParams.get("month")

    const query: Record<string, unknown> = {}
    if (classId) query.classId = classId
    if (month) query.month = month

    const payments = await Payment.find(query).lean()
    return NextResponse.json(payments.map((p) => serializePayment(p as Record<string, unknown>)))
  } catch (err) {
    console.error("GET /api/payments:", err)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

