/**
 * Seed script — creates the admin user
 * Run with: npx ts-node --project tsconfig.seed.json seed.ts
 * Requires: MONGODB_URI, ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME in .env.local
 */

import * as dotenv from "dotenv"
import path from "path"

dotenv.config({ path: path.resolve(__dirname, ".env.local") })

import mongoose from "mongoose"
import bcrypt from "bcryptjs"
import UserModel from "./models/User"
import SettingsModel from "./models/Settings"

const MONGODB_URI = process.env.MONGODB_URI!
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@academy.com"
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "Admin@123"
const ADMIN_NAME = process.env.ADMIN_NAME || "Academy Admin"

async function seed() {
  if (!MONGODB_URI) throw new Error("MONGODB_URI not set in .env.local")

  await mongoose.connect(MONGODB_URI)
  console.log("✓ Connected to MongoDB")

  const existing = await UserModel.findOne({ email: ADMIN_EMAIL })
  if (existing) {
    console.log(`✓ Admin user already exists: ${ADMIN_EMAIL}`)
  } else {
    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12)
    await UserModel.create({
      name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      passwordHash,
      role: "admin",
    })
    console.log(`✓ Admin user created: ${ADMIN_EMAIL}`)
  }

  // Ensure default settings
  const settings = await SettingsModel.findOne()
  if (!settings) {
    await SettingsModel.create({
      currency: "INR",
      currencySymbol: "₹",
      academyName: "Mentoring Academy",
    })
    console.log("✓ Default settings created")
  } else {
    console.log("✓ Settings already exist")
  }

  await mongoose.disconnect()
  console.log("✓ Seeding complete!")
}

seed().catch((err) => {
  console.error("Seeding failed:", err)
  process.exit(1)
})
