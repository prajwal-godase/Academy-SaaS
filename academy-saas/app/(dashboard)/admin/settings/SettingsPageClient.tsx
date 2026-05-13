"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, Settings2, Save } from "lucide-react"
import { toast } from "sonner"
import { CURRENCIES } from "@/lib/constants"

interface SettingsPageClientProps {
  initial: {
    currency: string
    currencySymbol: string
    academyName: string
  }
}

export default function SettingsPageClient({ initial }: SettingsPageClientProps) {
  const [currency, setCurrency] = useState(initial.currency)
  const [currencySymbol, setCurrencySymbol] = useState(initial.currencySymbol)
  const [academyName, setAcademyName] = useState(initial.academyName)
  const [customSymbol, setCustomSymbol] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleCurrencyChange = (code: string | null) => {
    if (!code) return
    setCurrency(code)
    const found = CURRENCIES.find((c) => c.code === code)
    if (found) {
      setCurrencySymbol(found.symbol)
      setCustomSymbol(false)
    } else {
      setCustomSymbol(true)
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currency, currencySymbol, academyName }),
      })
      if (res.ok) {
        toast.success("Settings saved successfully!")
      } else {
        toast.error("Failed to save settings")
      }
    } catch {
      toast.error("Something went wrong")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex-1 p-6 animate-fade-up">
      <div className="max-w-lg">
        <div
          className="rounded-2xl p-6"
          style={{
            background: "hsl(222 45% 10%)",
            border: "1px solid hsl(var(--border))",
          }}
        >
          <div className="flex items-center gap-3 mb-6">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: "rgba(98, 112, 243, 0.2)" }}
            >
              <Settings2 className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-200">Academy Settings</h2>
              <p className="text-xs text-slate-500">Configure academy-wide settings</p>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="academy-name">Academy Name</Label>
              <Input
                id="academy-name"
                placeholder="My Mentoring Academy"
                value={academyName}
                onChange={(e) => setAcademyName(e.target.value)}
                required
                style={{
                  background: "rgba(255,255,255,0.05)",
                  borderColor: "rgba(255,255,255,0.1)",
                }}
              />
            </div>

            <div
              className="rounded-xl p-4 space-y-4"
              style={{ background: "rgba(0,0,0,0.2)", border: "1px solid rgba(255,255,255,0.06)" }}
            >
              <h3 className="text-sm font-medium text-slate-300">Currency Settings</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="currency-select">Currency</Label>
                  <Select value={currency} onValueChange={handleCurrencyChange}>
                    <SelectTrigger
                      id="currency-select"
                      style={{
                        background: "rgba(255,255,255,0.05)",
                        borderColor: "rgba(255,255,255,0.1)",
                      }}
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent style={{ background: "hsl(222 45% 12%)" }}>
                      {CURRENCIES.map((c) => (
                        <SelectItem key={c.code} value={c.code}>
                          {c.label}
                        </SelectItem>
                      ))}
                      <SelectItem value="CUSTOM">Custom...</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="currency-symbol">Symbol</Label>
                  <Input
                    id="currency-symbol"
                    placeholder="₹"
                    value={currencySymbol}
                    onChange={(e) => setCurrencySymbol(e.target.value)}
                    required
                    readOnly={!customSymbol && currency !== "CUSTOM"}
                    style={{
                      background: "rgba(255,255,255,0.05)",
                      borderColor: "rgba(255,255,255,0.1)",
                    }}
                  />
                </div>
              </div>

              {currency === "CUSTOM" && (
                <div className="space-y-2">
                  <Label htmlFor="currency-code">Currency Code</Label>
                  <Input
                    id="currency-code"
                    placeholder="e.g. THB"
                    value={currency === "CUSTOM" ? "" : currency}
                    onChange={(e) => setCurrency(e.target.value.toUpperCase())}
                    maxLength={3}
                    style={{
                      background: "rgba(255,255,255,0.05)",
                      borderColor: "rgba(255,255,255,0.1)",
                    }}
                  />
                </div>
              )}

              <p className="text-xs text-slate-500">
                Preview: {currencySymbol}1,500 (used across all fee displays)
              </p>
            </div>

            <Button
              id="settings-save-btn"
              type="submit"
              disabled={loading}
              className="w-full gap-2"
              style={{
                background: "linear-gradient(135deg, hsl(235 80% 67%), hsl(270 80% 65%))",
              }}
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save Settings
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
