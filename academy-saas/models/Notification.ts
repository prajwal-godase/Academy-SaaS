import mongoose, { Document, Schema } from "mongoose"

export interface INotification extends Document {
  recipientId: mongoose.Types.ObjectId
  message: string
  link: string
  isRead: boolean
  createdAt: Date
}

const NotificationSchema = new Schema<INotification>(
  {
    recipientId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    message: { type: String, required: true },
    link: { type: String, required: true },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
)

export default mongoose.models.Notification ||
  mongoose.model<INotification>("Notification", NotificationSchema)
