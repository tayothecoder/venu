"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { TableGrid } from "@/components/table-grid"
import { ArrowLeft, Search, Crown, CheckCircle2, AlertTriangle, XCircle, Loader2, PartyPopper } from "lucide-react"

interface Guest {
  id: string
  roomNumber: string
  firstName: string
  lastName: string
  packageType: string
  checkIn: string
  checkOut: string
  vipStatus: string | null
  chargingAllowed: boolean
  chargeLimitPerNight: number | null
  notes: string | null
}

interface TableData {
  id: string
  number: number
  capacity: number
  status: string
}

const PKG_LABELS: Record<string, string> = { dbb: "Dinner, Bed & Breakfast", bb: "Bed & Breakfast", full_board: "Full Board", room_only: "Room Only" }
const PKG_SHORT: Record<string, string> = { dbb: "DBB", bb: "BB", full_board: "Full Board", room_only: "Room Only" }
const PKG_COLORS: Record<string, string> = { dbb: "bg-amber-500/15 text-amber-500", bb: "bg-blue-500/15 text-blue-500", full_board: "bg-emerald-500/15 text-emerald-500", room_only: "bg-zinc-500/15 text-zinc-400" }

export default function ResidentPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<Guest[]>([])
  const [searching, setSearching] = useState(false)
  const [guest, setGuest] = useState<Guest | null>(null)
  const [tables, setTables] = useState<TableData[]>([])
  const [selectedTable, setSelectedTable] = useState<TableData | null>(null)
  const [partySize, setPartySize] = useState(2)
  const [seating, setSeating] = useState(false)
  const [checkNumber, setCheckNumber] = useState("")
  const [seatedSessionId, setSeatedSessionId] = useState("")

  useEffect(() => {
    if (!query.trim()) { setResults([]); return }
    const t = setTimeout(async () => {
      setSearching(true)
      try {
        const res = await fetch(`/api/guests/search?q=${encodeURIComponent(query)}`)
        setResults(await res.json())
      } catch { setResults([]) }
      setSearching(false)
    }, 300)
    return () => clearTimeout(t)
  }, [query])

  useEffect(() => {
    if (step === 3) {
      fetch("/api/tables").then(r => r.json()).then(setTables)
    }
  }, [step])

  const selectGuest = (g: Guest) => { setGuest(g); setStep(2) }

  const handleSeat = async () => {
    if (!guest || !selectedTable) return
    setSeating(true)
    try {
      const res = await fetch("/api/seating", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tableId: selectedTable.id, guestId: guest.id, partySize, isResident: true }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setCheckNumber(data.checkNumber || "CHK-" + Date.now().toString(36).toUpperCase())
      setSeatedSessionId(data.id)
      setStep(5)
    } catch (err: any) {
      alert(err.message || "Failed to seat guest")
    }
    setSeating(false)
  }

  const goBack = () => {
    if (step === 1) router.push("/host")
    else if (step === 5) return
    else setStep(step - 1)
  }

  const chargingInfo = guest ? (
    guest.chargingAllowed
      ? guest.chargeLimitPerNight
        ? { icon: <AlertTriangle className="h-4 w-4 text-amber-500" />, text: `Limited - £${guest.chargeLimitPerNight} per night`, color: "text-amber-400" }
        : { icon: <CheckCircle2 className="h-4 w-4 text-emerald-500" />, text: "Can charge to room - unlimited", color: "text-emerald-400" }
      : { icon: <XCircle className="h-4 w-4 text-red-500" />, text: "Cannot charge to room", color: "text-red-400" }
  ) : null

  return (
    <div className="min-h-screen bg-zinc-950 p-4 md:p-8">
      <div className="mx-auto max-w-3xl">
        {step < 5 && (
          <>
            <div className="mb-6 flex items-center gap-3">
              <button onClick={goBack} className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/50 text-zinc-400 hover:text-white transition-colors">
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-xl font-bold text-white">Resident Seating</h1>
                <p className="text-sm text-zinc-500">Step {step} of 4</p>
              </div>
            </div>
            <div className="mb-8 flex gap-2">
              {[1, 2, 3, 4].map(s => (
                <div key={s} className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${s <= step ? "bg-amber-500" : "bg-zinc-800"}`} />
              ))}
            </div>
          </>
        )}

        {/* Step 1: Search */}
        {step === 1 && (
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-500" />
              <input autoFocus value={query} onChange={e => setQuery(e.target.value)} placeholder="Search by room number or guest name…" className="w-full rounded-xl border border-zinc-800 bg-zinc-900/50 py-4 pl-12 pr-4 text-lg text-zinc-200 placeholder:text-zinc-600 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500" />
              {searching && <Loader2 className="absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 animate-spin text-zinc-500" />}
            </div>
            <div className="space-y-2">
              {results.map(g => (
                <button key={g.id} onClick={() => selectGuest(g)} className="flex w-full items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900/50 px-5 py-4 text-left transition-all hover:border-amber-500/50 hover:bg-zinc-900 active:scale-[0.99]">
                  <div className="flex items-center gap-4">
                    <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-amber-500/10 text-sm font-bold text-amber-500">{g.roomNumber}</span>
                    <div>
                      <p className="text-base font-medium text-white">{g.firstName} {g.lastName}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${PKG_COLORS[g.packageType]}`}>{PKG_SHORT[g.packageType]}</span>
                        {g.chargingAllowed ? <span className="text-xs text-emerald-500">✓ Charges</span> : <span className="text-xs text-red-400">✗ No charges</span>}
                      </div>
                    </div>
                  </div>
                  {g.vipStatus && <Badge className="bg-amber-500/10 text-amber-500 border-0"><Crown className="mr-1 h-3 w-3" />{g.vipStatus}</Badge>}
                </button>
              ))}
              {query && !searching && results.length === 0 && <p className="py-8 text-center text-zinc-500">No guests found for &ldquo;{query}&rdquo;</p>}
              {!query && <p className="py-12 text-center text-zinc-600">Type a room number or guest name to search</p>}
            </div>
          </div>
        )}

        {/* Step 2: Guest Card */}
        {step === 2 && guest && (
          <Card className="border-zinc-800 bg-zinc-900/50">
            <CardHeader className="flex flex-row items-start justify-between">
              <div>
                <CardTitle className="text-2xl text-white">{guest.firstName} {guest.lastName}</CardTitle>
                <p className="text-base text-zinc-400 mt-1">Room {guest.roomNumber}</p>
              </div>
              {guest.vipStatus && <Badge className="bg-amber-500/10 text-amber-500 border-0 text-sm px-3 py-1"><Crown className="mr-1.5 h-3.5 w-3.5" />{guest.vipStatus}</Badge>}
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg bg-zinc-800/50 p-4">
                  <p className="text-xs text-zinc-500 mb-1">Package</p>
                  <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${PKG_COLORS[guest.packageType]}`}>{PKG_LABELS[guest.packageType]}</span>
                </div>
                <div className="rounded-lg bg-zinc-800/50 p-4">
                  <p className="text-xs text-zinc-500 mb-1">Stay</p>
                  <p className="text-sm font-medium text-white">
                    {new Date(guest.checkIn).toLocaleDateString("en-GB", { day: "numeric", month: "short" })} - {new Date(guest.checkOut).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                  </p>
                </div>
              </div>
              <div className={`flex items-center gap-3 rounded-lg p-4 ${guest.chargingAllowed ? (guest.chargeLimitPerNight ? "bg-amber-500/5 border border-amber-500/20" : "bg-emerald-500/5 border border-emerald-500/20") : "bg-red-500/5 border border-red-500/20"}`}>
                {chargingInfo?.icon}
                <span className={`text-sm font-medium ${chargingInfo?.color}`}>{chargingInfo?.text}</span>
              </div>
              {guest.notes && (
                <div className="rounded-lg bg-amber-500/5 border border-amber-500/20 p-4">
                  <p className="text-xs text-amber-600 font-medium mb-1">Notes</p>
                  <p className="text-sm text-amber-400">{guest.notes}</p>
                </div>
              )}
              <Button onClick={() => setStep(3)} className="w-full bg-amber-500 text-zinc-950 hover:bg-amber-400 h-14 text-lg font-semibold">
                Assign Table →
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Table Selection */}
        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-white">Select a Table</h2>
            <p className="text-sm text-zinc-500">Party of {partySize} · {tables.filter(t => t.status === "available").length} tables available</p>
            <TableGrid tables={tables} selectedId={selectedTable?.id ?? null} onSelect={setSelectedTable} />
            {selectedTable && (
              <Button onClick={() => setStep(4)} className="w-full bg-amber-500 text-zinc-950 hover:bg-amber-400 h-14 text-lg font-semibold">
                Continue - Table {selectedTable.number} →
              </Button>
            )}
          </div>
        )}

        {/* Step 4: Confirm */}
        {step === 4 && guest && selectedTable && (
          <Card className="border-zinc-800 bg-zinc-900/50">
            <CardHeader>
              <CardTitle className="text-xl text-white">Confirm Seating</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                {[
                  ["Guest", `${guest.firstName} ${guest.lastName}`],
                  ["Room", guest.roomNumber],
                  ["Package", PKG_SHORT[guest.packageType]],
                  ["Table", `Table ${selectedTable.number} (${selectedTable.capacity} seats)`],
                  ["Charging", guest.chargingAllowed ? (guest.chargeLimitPerNight ? `Limited - £${guest.chargeLimitPerNight}/night` : "Unlimited") : "Not allowed"],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between rounded-lg bg-zinc-800/50 px-4 py-3">
                    <span className="text-sm text-zinc-500">{label}</span>
                    <span className="text-sm font-medium text-white">{value}</span>
                  </div>
                ))}
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-zinc-400">Party Size</label>
                <div className="flex items-center gap-3">
                  <button onClick={() => setPartySize(Math.max(1, partySize - 1))} className="flex h-12 w-12 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 text-xl text-white hover:bg-zinc-800 active:scale-95">−</button>
                  <span className="w-12 text-center text-2xl font-bold text-white">{partySize}</span>
                  <button onClick={() => setPartySize(Math.min(selectedTable.capacity, partySize + 1))} className="flex h-12 w-12 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 text-xl text-white hover:bg-zinc-800 active:scale-95">+</button>
                </div>
              </div>
              <Button onClick={handleSeat} disabled={seating} className="w-full bg-amber-500 text-zinc-950 hover:bg-amber-400 h-14 text-lg font-semibold">
                {seating ? <><Loader2 className="mr-2 h-5 w-5 animate-spin" />Seating…</> : "✓ Seat Guest"}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Step 5: Success */}
        {step === 5 && guest && selectedTable && (
          <div className="flex flex-col items-center text-center py-8">
            <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/20 animate-in zoom-in">
              <CheckCircle2 className="h-10 w-10 text-emerald-500" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Guest Seated!</h2>
            <p className="text-zinc-400 mb-1">{guest.firstName} {guest.lastName} · Room {guest.roomNumber}</p>
            <p className="text-zinc-500 mb-1">Table {selectedTable.number} · Party of {partySize}</p>
            <div className="mt-2 inline-flex items-center rounded-lg bg-zinc-800/50 px-4 py-2">
              <span className="text-xs text-zinc-500 mr-2">Check #</span>
              <span className="text-sm font-mono font-bold text-amber-500">{checkNumber}</span>
            </div>
            {guest.chargingAllowed && (
              <p className="mt-3 text-sm text-emerald-500">✓ Room charges enabled</p>
            )}
            <div className="mt-8 flex flex-col gap-3 w-full max-w-md">
              {seatedSessionId && (
                <Button onClick={() => router.push(`/host/pos/${seatedSessionId}`)} className="w-full bg-emerald-600 text-white hover:bg-emerald-500 h-12 text-base font-semibold">
                  Open Till / Take Order
                </Button>
              )}
              <div className="flex gap-3">
                <Button onClick={() => { setStep(1); setQuery(""); setGuest(null); setSelectedTable(null); setPartySize(2) }} className="flex-1 bg-amber-500 text-zinc-950 hover:bg-amber-400 h-12 text-base font-semibold">
                  Seat Another
                </Button>
                <Button onClick={() => router.push("/floor-plan")} variant="outline" className="flex-1 border-zinc-700 text-zinc-300 hover:bg-zinc-800 h-12 text-base">
                  View Floor Plan
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
