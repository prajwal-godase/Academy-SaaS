export const ROLES = {
  ADMIN: "admin",
  TUTOR: "tutor",
  STUDENT: "student",
} as const

export type Role = (typeof ROLES)[keyof typeof ROLES]

export const SESSION_STATUS = {
  PENDING: "pending",
  APPROVED: "approved",
} as const

export const PAYMENT_TYPES = {
  STUDENT: "student",
  TUTOR: "tutor",
} as const

export const CURRENCIES = [
  { code: "INR", symbol: "₹", label: "Indian Rupee (₹)" },
  { code: "USD", symbol: "$", label: "US Dollar ($)" },
  { code: "EUR", symbol: "€", label: "Euro (€)" },
  { code: "GBP", symbol: "£", label: "British Pound (£)" },
  { code: "AUD", symbol: "A$", label: "Australian Dollar (A$)" },
  { code: "CAD", symbol: "C$", label: "Canadian Dollar (C$)" },
  { code: "SGD", symbol: "S$", label: "Singapore Dollar (S$)" },
  { code: "AED", symbol: "د.إ", label: "UAE Dirham (د.إ)" },
]
