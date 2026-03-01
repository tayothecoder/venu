"use client"

import { useState, useEffect, useCallback } from "react"
import { CalendarDays, Users, Clock, Filter, ChevronLeft, ChevronRight, Loader2 } from "lucide-react"

interface Booking {
  id: string
  customerName: string
  customerEmail: string | null
  customerPhone: string | null
  partySize: number
  date: string
  timeSlot: string
  status: string
  notes: string | null
  dietaryNotes: string | null
  specialOccasion: string | null
  source: string
  table: { number: number } | null
}

const STATUS_COLORS: Record<string, string> = {
  confirmed: "bg-blue-500/10 text-blue-400",
  seated: "bg-green-500/10 text-green-400",
  completed: "bg-zinc-500/10 text-zinc-400",
  cancelled: "bg-red-500/10 text-red-400",
  no_show: "bg-orange-500/10 text-orange-400",
}

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [statusFilter, setStatusFilter] = useState("")
  const [selected, setSelected] = useState<Booking | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams({ date })
    if (statusFilter) params.set("status", statusFilter)
    const res = await fetch(`/api/bookings?${params}`)
    if (res.ok) setBookings(await res.json())
    setLoading(false)
  }, [date, statusFilter])

  useEffect(() => { load() }, [load])

  const updateBooking = async (id: string, data: Record<string, any>) => {
    await fetch(`/api/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })
    load()
    setSelected(null)
  }

  const shiftDate = (days: number) => {
    const d = new Date(date)
    d.setDate(d.getDate() + days)
    setDate(d.toISOString().slice(0, 10))
  }

  const isToday = date === new Date().toISOString().slice(0, 10)
  const totalCovers = bookings.reduce((sum, b) => sum + (b.status !== "cancelled" ? b.partySize : 0), 0)

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Bookings</h1>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1 bg-zinc-800/50 rounded-lg p-1">
            <button onClick={() => shiftDate(-1)} className="p-1.5 text-zinc-400 hover:text-white"><ChevronLeft className="h-4 w-4" /></button>
            <button onClick={() => setDate(new Date().toISOString().slice(0, 10))} className={`px-3 py-1 text-xs rounded font-medium ${isToday ? "bg-amber-500 text-zinc-950" : "text-zinc-400 hover:text-white"}`}>Today</button>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="bg-transparent text-zinc-300 text-sm border-0 focus:outline-none" />
            <button onClick={() => shiftDate(1)} className="p-1.5 text-zinc-400 hover:text-white"><ChevronRight className="h-4 w-4" /></button>
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="bg-zinc-800/50 border border-zinc-700 text-zinc-300 text-sm rounded-lg px-3 py-2 focus:outline-none">
            <option value="">All statuses</option>
            <option value="confirmed">Confirmed</option>
            <option value="seated">Seated</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
            <option value="no_show">No Show</option>
          </select>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-zinc-800/30 border border-zinc-800 rounded-xl p-4">
          <p className="text-zinc-500 text-xs font-medium">Total Bookings</p>
          <p className="text-2xl font-bold text-white">{bookings.length}</p>
        </div>
        <div className="bg-zinc-800/30 border border-zinc-800 rounded-xl p-4">
          <p className="text-zinc-500 text-xs font-medium">Total Covers</p>
          <p className="text-2xl font-bold text-white">{totalCovers}</p>
        </div>
        <div className="bg-zinc-800/30 border border-zinc-800 rounded-xl p-4">
          <p className="text-zinc-500 text-xs font-medium">Confirmed</p>
          <p className="text-2xl font-bold text-white">{bookings.filter((b) => b.status === "confirmed").length}</p>
        </div>
      </div>

      {loading ? (
        <div className="py-12 text-center"><Loader2 className="h-6 w-6 animate-spin text-zinc-500 mx-auto" /></div>
      ) : bookings.length === 0 ? (
        <div className="py-12 text-center text-zinc-500">No bookings for this date</div>
      ) : (
        <div className="space-y-2">
          {bookings.map((b) => (
            <div key={b.id} onClick={() => setSelected(selected?.id === b.id ? null : b)} className={`bg-zinc-800/30 border border-zinc-800 rounded-xl p-4 cursor-pointer hover:border-zinc-700 transition-colors ${selected?.id === b.id ? "border-amber-500/50" : ""}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="text-amber-500 font-mono font-bold text-lg w-14">{b.timeSlot}</div>
                  <div>
                    <p className="text-white font-medium">{b.customerName}</p>
                    <div className="flex items-center gap-3 text-zinc-500 text-xs mt-0.5">
                      <span className="flex items-center gap-1"><Users className="h-3 w-3" />{b.partySize}</span>
                      {b.table && <span>Table {b.table.number}</span>}
                      {b.specialOccasion && <span className="text-amber-400">{b.specialOccasion}</span>}
                      <span className="capitalize text-zinc-600">{b.source}</span>
                    </div>
                  </div>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[b.status] || "bg-zinc-700 text-zinc-300"}`}>
                  {b.status.replace("_", " ")}
                </span>
              </div>

              {selected?.id === b.id && (
                <div className="mt-4 pt-4 border-t border-zinc-800 space-y-3">
                  {b.customerEmail && <p className="text-zinc-400 text-sm">{b.customerEmail}</p>}
                  {b.customerPhone && <p className="text-zinc-400 text-sm">{b.customerPhone}</p>}
                  {b.dietaryNotes && <p className="text-zinc-400 text-sm">Diet: {b.dietaryNotes}</p>}
                  {b.notes && <p className="text-zinc-400 text-sm">Note: {b.notes}</p>}
                  <div className="flex gap-2 flex-wrap">
                    {b.status === "confirmed" && (
                      <>
                        <button onClick={(e) => { e.stopPropagation(); updateBooking(b.id, { status: "seated" }) }} className="px-3 py-1.5 bg-green-500/10 text-green-400 rounded-lg text-xs font-medium hover:bg-green-500/20">Seat</button>
                        <button onClick={(e) => { e.stopPropagation(); updateBooking(b.id, { status: "no_show" }) }} className="px-3 py-1.5 bg-orange-500/10 text-orange-400 rounded-lg text-xs font-medium hover:bg-orange-500/20">No Show</button>
                        <button onClick={(e) => { e.stopPropagation(); updateBooking(b.id, { status: "cancelled" }) }} className="px-3 py-1.5 bg-red-500/10 text-red-400 rounded-lg text-xs font-medium hover:bg-red-500/20">Cancel</button>
                      </>
                    )}
                    {b.status === "seated" && (
                      <button onClick={(e) => { e.stopPropagation(); updateBooking(b.id, { status: "completed" }) }} className="px-3 py-1.5 bg-zinc-500/10 text-zinc-400 rounded-lg text-xs font-medium hover:bg-zinc-500/20">Complete</button>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
