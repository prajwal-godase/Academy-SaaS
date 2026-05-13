import mongoose, { Document, Schema } from "mongoose"

export interface IClass extends Document {
  title: string
  studentId: mongoose.Types.ObjectId
  tutorId: mongoose.Types.ObjectId
  studentFeePerSession: number
  tutorPayPerSession: number
  adminCommissionPerSession: number
  currency: string
  createdAt: Date
  isArchived: boolean
}

const ClassSchema = new Schema<IClass>(
  {
    title: { type: String, required: true },
    studentId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    tutorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    studentFeePerSession: { type: Number, required: true },
    tutorPayPerSession: { type: Number, required: true },
    adminCommissionPerSession: { type: Number, required: true },
    currency: { type: String, default: "INR" },
    isArchived: { type: Boolean, default: false },
  },
  { timestamps: true }
)

export default mongoose.models.Class || mongoose.model<IClass>("Class", ClassSchema)
