import mongoose, { Document, Schema } from "mongoose"

export interface IPayment extends Document {
  classId: mongoose.Types.ObjectId
  month: string
  type: "student" | "tutor"
  targetUserId: mongoose.Types.ObjectId
  totalAmount: number
  isPaid: boolean
  markedPaidAt: Date | null
  markedPaidBy: mongoose.Types.ObjectId | null
}

const PaymentSchema = new Schema<IPayment>(
  {
    classId: { type: Schema.Types.ObjectId, ref: "Class", required: true },
    month: { type: String, required: true }, // "YYYY-MM"
    type: { type: String, enum: ["student", "tutor"], required: true },
    targetUserId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    totalAmount: { type: Number, required: true },
    isPaid: { type: Boolean, default: false },
    markedPaidAt: { type: Date, default: null },
    markedPaidBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
)

// Unique index to prevent duplicate payment records
PaymentSchema.index({ classId: 1, month: 1, type: 1 }, { unique: true })

export default mongoose.models.Payment || mongoose.model<IPayment>("Payment", PaymentSchema)
