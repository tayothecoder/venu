"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { TableGrid } from "@/components/table-grid"
import { ArrowLeft, CheckCircle2, Loader2 } from "lucide-react"

interface TableData {
  id: string
  number: number
  capacity: number
  status: string
}

export default function WalkInPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [name, setName] = useState("")
  const [partySize, setPartySize] = useState(2)
  const [tables, setTables] = useState<TableData[]>([])
  const [selectedTable, setSelectedTable] = useState<TableData | null>(null)
  const [seating, setSeating] = useState(false)
  const [seatedTable, setSeatedTable] = useState<TableData | null>(null)
  const [seatedSessionId, setSeatedSessionId] = useState("")

  useEffect(() => {
    if (step === 2) {
      fetch("/api/tables").then(r => r.json()).then(setTables)
    }
  }, [step])

  const handleSeat = async () => {
    if (!selectedTable) return
    setSeating(true)
    try {
      const res = await fetch("/api/seating", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tableId: selectedTable.id, partySize, name: name || "Walk-in Guest", isResident: false }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setSeatedTable(selectedTable)
      setSeatedSessionId(data.id)
      setStep(4)
    } catch (err: any) {
      alert(err.message || "Failed to seat guest")
    }
    setSeating(false)
  }

  return (
    <div className="min-h-screen bg-zinc-950 p-4 md:p-8">
      <div className="mx-auto max-w-3xl">
        {step < 4 && (
          <>
            <div className="mb-6 flex items-center gap-3">
              <button onClick={() => step > 1 ? setStep(step - 1) : router.push("/host")} className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/50 text-zinc-400 hover:text-white transition-colors">
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-xl font-bold text-white">Walk-In Seating</h1>
                <p className="text-sm text-zinc-500">Step {step} of 3</p>
              </div>
            </div>
            <div className="mb-8 flex gap-2">
              {[1, 2, 3].map(s => (
                <div key={s} className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${s <= step ? "bg-amber-500" : "bg-zinc-800"}`} />
              ))}
            </div>
          </>
        )}

        {step === 1 && (
          <div className="space-y-6">
            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-300">Guest Name</label>
              <input autoFocus value={name} onChange={e => setName(e.target.value)} placeholder="Optional" className="w-full rounded-xl border border-zinc-800 bg-zinc-900/50 py-4 px-4 text-lg text-zinc-200 placeholder:text-zinc-600 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500" />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-300">Party Size</label>
              <div className="flex items-center gap-3">
                <button onClick={() => setPartySize(Math.max(1, partySize - 1))} className="flex h-14 w-14 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 text-2xl text-white hover:bg-zinc-800 active:scale-95">−</button>
                <span className="w-16 text-center text-3xl font-bold text-white">{partySize}</span>
                <button onClick={() => setPartySize(Math.min(20, partySize + 1))} className="flex h-14 w-14 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 text-2xl text-white hover:bg-zinc-800 active:scale-95">+</button>
              </div>
            </div>
            <Button onClick={() => setStep(2)} className="w-full bg-amber-500 text-zinc-950 hover:bg-amber-400 h-14 text-lg font-semibold">
              Choose Table →
            </Button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-white">Select a Table</h2>
            <p className="text-sm text-zinc-500">Party of {partySize} · {tables.filter(t => t.status === "available").length} tables available</p>
            <TableGrid tables={tables} selectedId={selectedTable?.id ?? null} onSelect={setSelectedTable} />
            {selectedTable && (
              <Button onClick={() => setStep(3)} className="w-full bg-amber-500 text-zinc-950 hover:bg-amber-400 h-14 text-lg font-semibold">
                Continue - Table {selectedTable.number} →
              </Button>
            )}
          </div>
        )}

        {step === 3 && selectedTable && (
          <Card className="border-zinc-800 bg-zinc-900/50">
            <CardHeader>
              <CardTitle className="text-xl text-white">Confirm Seating</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                {[
                  ["Name", name || "Walk-in Guest"],
                  ["Party Size", String(partySize)],
                  ["Table", `Table ${selectedTable.number} (${selectedTable.capacity} seats)`],
                  ["Type", "Walk-In (no room charges)"],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between rounded-lg bg-zinc-800/50 px-4 py-3">
                    <span className="text-sm text-zinc-500">{label}</span>
                    <span className="text-sm font-medium text-white">{value}</span>
                  </div>
                ))}
              </div>
              <Button onClick={handleSeat} disabled={seating} className="w-full bg-amber-500 text-zinc-950 hover:bg-amber-400 h-14 text-lg font-semibold">
                {seating ? <><Loader2 className="mr-2 h-5 w-5 animate-spin" />Seating…</> : "✓ Seat Guest"}
              </Button>
            </CardContent>
          </Card>
        )}

        {step === 4 && seatedTable && (
          <div className="flex flex-col items-center text-center py-8">
            <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/20">
              <CheckCircle2 className="h-10 w-10 text-emerald-500" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Guest Seated!</h2>
            <p className="text-zinc-400 mb-1">{name || "Walk-in Guest"}</p>
            <p className="text-zinc-500">Table {seatedTable.number} · Party of {partySize}</p>
            <div className="mt-8 flex flex-col gap-3 w-full max-w-md">
              {seatedSessionId && (
                <Button onClick={() => router.push(`/host/pos/${seatedSessionId}`)} className="w-full bg-emerald-600 text-white hover:bg-emerald-500 h-12 text-base font-semibold">
                  Open Till / Take Order
                </Button>
              )}
              <div className="flex gap-3">
                <Button onClick={() => { setStep(1); setName(""); setSelectedTable(null); setPartySize(2) }} className="flex-1 bg-amber-500 text-zinc-950 hover:bg-amber-400 h-12 text-base font-semibold">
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
