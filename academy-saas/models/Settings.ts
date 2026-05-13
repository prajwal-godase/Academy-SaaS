import mongoose, { Document, Schema } from "mongoose"

export interface ISettings extends Document {
  currency: string
  currencySymbol: string
  academyName: string
}

const SettingsSchema = new Schema<ISettings>({
  currency: { type: String, default: "INR" },
  currencySymbol: { type: String, default: "₹" },
  academyName: { type: String, default: "Mentoring Academy" },
})

export default mongoose.models.Settings ||
  mongoose.model<ISettings>("Settings", SettingsSchema)
