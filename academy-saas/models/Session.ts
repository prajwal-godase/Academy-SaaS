import mongoose, { Document, Schema } from "mongoose"

export interface ISession extends Document {
  classId: mongoose.Types.ObjectId
  title: string
  date: Date
  time: string
  durationMinutes: number
  status: "pending" | "approved"
  createdBy: mongoose.Types.ObjectId
  approvedAt: Date | null
  isArchived: boolean
}

const SessionSchema = new Schema<ISession>(
  {
    classId: { type: Schema.Types.ObjectId, ref: "Class", required: true },
    title: { type: String, required: true },
    date: { type: Date, required: true },
    time: { type: String, required: true },
    durationMinutes: { type: Number, required: true },
    status: { type: String, enum: ["pending", "approved"], default: "pending" },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    approvedAt: { type: Date, default: null },
    isArchived: { type: Boolean, default: false },
  },
  { timestamps: true }
)

export default mongoose.models.Session || mongoose.model<ISession>("Session", SessionSchema)
