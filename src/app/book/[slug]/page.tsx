"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import { UtensilsCrossed, CalendarDays, Clock, Users, ChevronLeft, ChevronRight, Check, Loader2 } from "lucide-react"

interface TenantInfo {
  id: string
  name: string
  slug: string
  logo: string | null
  primaryColor: string
  secondaryColor: string
  phone: string | null
  address: string | null
  city: string | null
  description: string | null
}

interface SlotData {
  time: string
  available: boolean
}

const PARTY_SIZES = [1, 2, 3, 4, 5, 6, 7, 8]
const OCCASIONS = ["", "Birthday", "Anniversary", "Date Night", "Business Dinner", "Celebration", "Other"]

function isLightColor(hex: string): boolean {
  const c = hex.replace('#', '')
  const r = parseInt(c.substring(0, 2), 16)
  const g = parseInt(c.substring(2, 4), 16)
  const b = parseInt(c.substring(4, 6), 16)
  const brightness = (r * 299 + g * 587 + b * 114) / 1000
  return brightness > 155
}

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate()
}

function getFirstDayOfMonth(year: number, month: number) {
  return new Date(year, month, 1).getDay()
}

export default function BookingPage() {
  const { slug } = useParams<{ slug: string }>()
  const [tenant, setTenant] = useState<TenantInfo | null>(null)
  const [loading, setLoading] = useState(true)
  const [step, setStep] = useState(0) // 0=date, 1=time, 2=details, 3=confirm
  const [selectedDate, setSelectedDate] = useState<string>("")
  const [selectedTime, setSelectedTime] = useState("")
  const [partySize, setPartySize] = useState(2)
  const [slots, setSlots] = useState<SlotData[]>([])
  const [slotsLoading, setSlotsLoading] = useState(false)
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [dietary, setDietary] = useState("")
  const [occasion, setOccasion] = useState("")
  const [notes, setNotes] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [bookingRef, setBookingRef] = useState("")
  const [error, setError] = useState("")

  const [calYear, setCalYear] = useState(new Date().getFullYear())
  const [calMonth, setCalMonth] = useState(new Date().getMonth())

  useEffect(() => {
    fetch(`/api/book/${slug}`)
      .then((r) => r.ok ? r.json() : Promise.reject())
      .then(setTenant)
      .catch(() => setTenant(null))
      .finally(() => setLoading(false))
  }, [slug])

  useEffect(() => {
    if (!selectedDate) return
    setSlotsLoading(true)
    fetch(`/api/book/${slug}/slots?date=${selectedDate}&partySize=${partySize}`)
      .then((r) => r.json())
      .then((d) => setSlots(d.slots || []))
      .catch(() => setSlots([]))
      .finally(() => setSlotsLoading(false))
  }, [slug, selectedDate, partySize])

  const primary = tenant?.primaryColor || "#f59e0b"
  const bgIsLight = isLightColor(tenant?.secondaryColor || "#18181b")
  const textColor = bgIsLight ? "#18181b" : "#ffffff"
  const mutedText = bgIsLight ? "#71717a" : "rgba(255,255,255,0.5)"
  const faintText = bgIsLight ? "#a1a1aa" : "rgba(255,255,255,0.3)"
  const subtleText = bgIsLight ? "#52525b" : "rgba(255,255,255,0.6)"
  const disabledText = bgIsLight ? "#d4d4d8" : "rgba(255,255,255,0.1)"
  const borderColor = bgIsLight ? "rgba(0,0,0,0.1)" : "rgba(255,255,255,0.1)"
  const cardBg = bgIsLight ? "rgba(255,255,255,0.8)" : "rgba(255,255,255,0.05)"
  const inputBg = bgIsLight ? "#ffffff" : "rgba(0,0,0,0.2)"
  const inputBorder = bgIsLight ? "rgba(0,0,0,0.15)" : "rgba(255,255,255,0.1)"
  const hoverBg = bgIsLight ? "rgba(0,0,0,0.05)" : "rgba(255,255,255,0.1)"

  const handleSubmit = async () => {
    setSubmitting(true)
    setError("")
    try {
      const res = await fetch(`/api/book/${slug}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customerName: name, customerEmail: email, customerPhone: phone, partySize, date: selectedDate, timeSlot: selectedTime, dietaryNotes: dietary, specialOccasion: occasion, notes }),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || "Booking failed")
      }
      const data = await res.json()
      setBookingRef(data.id)
      setStep(3)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-amber-500" />
      </div>
    )
  }

  if (!tenant) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-zinc-400">
        <p>Restaurant not found</p>
      </div>
    )
  }

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const daysInMonth = getDaysInMonth(calYear, calMonth)
  const firstDay = getFirstDayOfMonth(calYear, calMonth)
  const monthName = new Date(calYear, calMonth).toLocaleString("en-GB", { month: "long", year: "numeric" })

  return (
    <div className="min-h-screen" style={{ backgroundColor: tenant.secondaryColor }}>
      {/* Header */}
      <div className="px-6 py-4" style={{ borderBottom: `1px solid ${borderColor}` }}>
        <div className="max-w-lg mx-auto flex items-center gap-3">
          {tenant.logo ? (
            <img src={tenant.logo} alt="" className="h-10 w-10 rounded-lg object-cover" />
          ) : (
            <div className="h-10 w-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: primary }}>
              <UtensilsCrossed className="h-5 w-5 text-white" />
            </div>
          )}
          <div>
            <h1 className="font-bold text-lg" style={{ color: textColor }}>{tenant.name}</h1>
            {tenant.city && <p className="text-xs" style={{ color: mutedText }}>{tenant.address ? `${tenant.address}, ` : ""}{tenant.city}</p>}
          </div>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-6 py-8">
        {/* Success */}
        {step === 3 && (
          <div className="text-center py-12">
            <div className="h-16 w-16 rounded-full mx-auto mb-6 flex items-center justify-center" style={{ backgroundColor: primary }}>
              <Check className="h-8 w-8 text-white" />
            </div>
            <h2 className="text-2xl font-bold mb-2" style={{ color: textColor }}>Booking Confirmed!</h2>
            <p className="mb-6" style={{ color: mutedText }}>Reference: {bookingRef?.slice(-8).toUpperCase()}</p>
            <div className="rounded-xl p-6 text-left space-y-2 mb-8" style={{ backgroundColor: cardBg }}>
              <p className="text-sm" style={{ color: subtleText }}><span className="font-medium" style={{ color: textColor }}>{name}</span></p>
              <p className="text-sm" style={{ color: subtleText }}>{new Date(selectedDate).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })} at {selectedTime}</p>
              <p className="text-sm" style={{ color: subtleText }}>{partySize} {partySize === 1 ? "guest" : "guests"}</p>
              {occasion && <p className="text-sm" style={{ color: subtleText }}>{occasion}</p>}
            </div>
            <button onClick={() => { setStep(0); setSelectedDate(""); setSelectedTime(""); setName(""); setEmail(""); setPhone(""); }} className="text-sm px-6 py-2 rounded-lg font-medium" style={{ backgroundColor: primary, color: "#ffffff" }}>
              Make Another Booking
            </button>
          </div>
        )}

        {/* Party size */}
        {step < 3 && (
          <>
            <div className="mb-8">
              <label className="text-sm font-medium mb-3 block flex items-center gap-2" style={{ color: subtleText }}>
                <Users className="h-4 w-4" /> Party Size
              </label>
              <div className="flex gap-2 flex-wrap">
                {PARTY_SIZES.map((s) => (
                  <button key={s} onClick={() => { setPartySize(s); setSelectedTime("") }} className="h-10 w-10 rounded-lg font-medium text-sm transition-colors" style={partySize === s ? { backgroundColor: primary, color: "#ffffff" } : { backgroundColor: cardBg, color: mutedText }}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Step 0: Date */}
        {step === 0 && (
          <div>
            <label className="text-sm font-medium mb-3 block flex items-center gap-2" style={{ color: subtleText }}>
              <CalendarDays className="h-4 w-4" /> Select Date
            </label>
            <div className="rounded-xl p-4" style={{ backgroundColor: cardBg }}>
              <div className="flex items-center justify-between mb-4">
                <button onClick={() => { if (calMonth === 0) { setCalMonth(11); setCalYear(calYear - 1) } else setCalMonth(calMonth - 1) }} className="p-1" style={{ color: mutedText }}>
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <span className="font-medium text-sm" style={{ color: textColor }}>{monthName}</span>
                <button onClick={() => { if (calMonth === 11) { setCalMonth(0); setCalYear(calYear + 1) } else setCalMonth(calMonth + 1) }} className="p-1" style={{ color: mutedText }}>
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
              <div className="grid grid-cols-7 gap-1 text-center mb-2">
                {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
                  <div key={d} className="text-xs py-1" style={{ color: faintText }}>{d}</div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: firstDay }).map((_, i) => <div key={`e${i}`} />)}
                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const day = i + 1
                  const dateStr = `${calYear}-${String(calMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`
                  const dateObj = new Date(calYear, calMonth, day)
                  const isPast = dateObj < today
                  const isSelected = selectedDate === dateStr
                  return (
                    <button key={day} disabled={isPast} onClick={() => { setSelectedDate(dateStr); setSelectedTime(""); setStep(1) }}
                      className="h-9 rounded-lg text-sm transition-colors"
                      style={isPast ? { color: disabledText, cursor: "not-allowed" } : isSelected ? { backgroundColor: primary, color: "#ffffff", fontWeight: 500 } : { color: subtleText }}
                    >
                      {day}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {/* Step 1: Time */}
        {step === 1 && (
          <div>
            <button onClick={() => setStep(0)} className="text-sm mb-4 flex items-center gap-1" style={{ color: faintText }}>
              <ChevronLeft className="h-4 w-4" /> Change date
            </button>
            <p className="text-sm mb-2" style={{ color: mutedText }}>
              {new Date(selectedDate).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}
            </p>
            <label className="text-sm font-medium mb-3 block flex items-center gap-2" style={{ color: subtleText }}>
              <Clock className="h-4 w-4" /> Select Time
            </label>
            {slotsLoading ? (
              <div className="py-8 text-center"><Loader2 className="h-6 w-6 animate-spin mx-auto" style={{ color: faintText }} /></div>
            ) : slots.length === 0 ? (
              <p className="text-sm py-8 text-center" style={{ color: faintText }}>No available slots for this date</p>
            ) : (
              <div className="grid grid-cols-4 gap-2">
                {slots.filter(s => s.available).map((s) => (
                  <button key={s.time} onClick={() => { setSelectedTime(s.time); setStep(2) }}
                    className="py-2.5 rounded-lg text-sm font-medium transition-colors"
                    style={selectedTime === s.time ? { backgroundColor: primary, color: "#ffffff" } : { backgroundColor: cardBg, color: subtleText }}
                  >
                    {s.time}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Step 2: Details */}
        {step === 2 && (
          <div>
            <button onClick={() => setStep(1)} className="text-sm mb-4 flex items-center gap-1" style={{ color: faintText }}>
              <ChevronLeft className="h-4 w-4" /> Change time
            </button>
            <p className="text-sm mb-6" style={{ color: mutedText }}>
              {new Date(selectedDate).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })} at {selectedTime} · {partySize} {partySize === 1 ? "guest" : "guests"}
            </p>

            {error && <p className="bg-red-500/10 text-red-400 text-sm rounded-lg px-4 py-2 mb-4">{error}</p>}

            <div className="space-y-4">
              <div>
                <label className="text-xs font-medium mb-1 block" style={{ color: subtleText }}>Name *</label>
                <input value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-lg px-4 py-3 text-sm focus:outline-none" style={{ backgroundColor: inputBg, border: `1px solid ${inputBorder}`, color: textColor }} placeholder="Your name" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium mb-1 block" style={{ color: subtleText }}>Email</label>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-lg px-4 py-3 text-sm focus:outline-none" style={{ backgroundColor: inputBg, border: `1px solid ${inputBorder}`, color: textColor }} placeholder="email@example.com" />
                </div>
                <div>
                  <label className="text-xs font-medium mb-1 block" style={{ color: subtleText }}>Phone</label>
                  <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded-lg px-4 py-3 text-sm focus:outline-none" style={{ backgroundColor: inputBg, border: `1px solid ${inputBorder}`, color: textColor }} placeholder="+44..." />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium mb-1 block" style={{ color: subtleText }}>Special Occasion</label>
                <select value={occasion} onChange={(e) => setOccasion(e.target.value)} className="w-full rounded-lg px-4 py-3 text-sm focus:outline-none appearance-none" style={{ backgroundColor: inputBg, border: `1px solid ${inputBorder}`, color: textColor }}>
                  <option value="">None</option>
                  {OCCASIONS.filter(Boolean).map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium mb-1 block" style={{ color: subtleText }}>Dietary Requirements</label>
                <input value={dietary} onChange={(e) => setDietary(e.target.value)} className="w-full rounded-lg px-4 py-3 text-sm focus:outline-none" style={{ backgroundColor: inputBg, border: `1px solid ${inputBorder}`, color: textColor }} placeholder="Allergies, vegetarian, etc." />
              </div>
              <div>
                <label className="text-xs font-medium mb-1 block" style={{ color: subtleText }}>Notes</label>
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className="w-full rounded-lg px-4 py-3 text-sm focus:outline-none resize-none" style={{ backgroundColor: inputBg, border: `1px solid ${inputBorder}`, color: textColor }} placeholder="Any special requests?" />
              </div>
              <button onClick={handleSubmit} disabled={!name || submitting} className="w-full py-3 rounded-lg font-semibold text-sm transition-colors disabled:opacity-50" style={{ backgroundColor: primary, color: "#ffffff" }}>
                {submitting ? <Loader2 className="h-4 w-4 animate-spin mx-auto" /> : "Confirm Booking"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
