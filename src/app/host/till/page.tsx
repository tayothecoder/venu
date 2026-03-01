"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft, Monitor, Users, Clock, DollarSign, Plus, X, Loader2 } from "lucide-react"

interface TableSession {
  id: string
  number: number
  capacity: number
  status: string
  session?: {
    id: string
    partySize: number
    guestName: string | null
    roomNumber: string | null
    seatedAt: string
    order?: {
      total: number
      itemCount: number
    }
  }
}

export default function TillPage() {
  const router = useRouter()
  const [tables, setTables] = useState<TableSession[]>([])
  const [loading, setLoading] = useState(true)
  const [showQuickAdd, setShowQuickAdd] = useState(false)
  const [newNumber, setNewNumber] = useState("")
  const [newCapacity, setNewCapacity] = useState("4")
  const [adding, setAdding] = useState(false)
  const [addError, setAddError] = useState("")

  const loadTables = () => {
    fetch("/api/tables")
      .then(r => r.json())
      .then(data => {
        setTables(data.tables || data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }

  useEffect(() => { loadTables() }, [])

  const activeTables = tables.filter(t => t.status !== "available")
  const availableTables = tables.filter(t => t.status === "available")

  const quickAddTable = async () => {
    const num = parseInt(newNumber)
    const cap = parseInt(newCapacity) || 4
    if (!num) { setAddError("Enter a table number"); return }

    setAdding(true)
    setAddError("")
    const res = await fetch("/api/tables/manage", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ number: num, capacity: cap }),
    })
    if (!res.ok) {
      const data = await res.json()
      setAddError(data.error || "Failed")
      setAdding(false)
      return
    }
    setAdding(false)
    setShowQuickAdd(false)
    setNewNumber("")
    setNewCapacity("4")
    loadTables()
  }

  const quickSeatAndOpen = async (tableId: string) => {
    const res = await fetch("/api/seating", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tableId, partySize: 1, name: "Bar", isResident: false }),
    })
    if (res.ok) {
      const data = await res.json()
      router.push(`/host/pos/${data.id}`)
    }
  }

  function getElapsed(seatedAt: string) {
    const mins = Math.floor((Date.now() - new Date(seatedAt).getTime()) / 60000)
    if (mins < 60) return `${mins}m`
    return `${Math.floor(mins / 60)}h ${mins % 60}m`
  }

  function statusColor(status: string) {
    switch (status) {
      case "seated": return "border-amber-500/50 bg-amber-500/5"
      case "in_service": return "border-blue-500/50 bg-blue-500/5"
      case "clearing": return "border-zinc-500/50 bg-zinc-500/5"
      default: return "border-zinc-800 bg-zinc-900/50"
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 p-6">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => router.push("/host")} className="rounded-lg border border-zinc-800 p-2 text-zinc-400 hover:text-white hover:border-zinc-600 transition-colors">
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                <Monitor className="h-6 w-6 text-emerald-500" />
                Till / POS
              </h1>
              <p className="text-sm text-zinc-500">Select a table to manage orders</p>
            </div>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <button
              onClick={() => setShowQuickAdd(!showQuickAdd)}
              className="flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1.5 text-emerald-400 font-medium hover:bg-emerald-500/20 transition-colors"
            >
              {showQuickAdd ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
              {showQuickAdd ? "Cancel" : "New Table"}
            </button>
            <span className="rounded-full bg-amber-500/10 px-3 py-1 text-amber-500 font-medium">{activeTables.length} active</span>
            <span className="rounded-full bg-zinc-800 px-3 py-1 text-zinc-400">{availableTables.length} available</span>
          </div>
        </div>

        {showQuickAdd && (
          <div className="mb-6 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
            <div className="flex items-end gap-3">
              <div className="space-y-1">
                <label className="text-xs text-zinc-400">Table #</label>
                <input
                  type="number" min={1} autoFocus placeholder="e.g. 30"
                  className="w-24 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white placeholder-zinc-600 focus:border-emerald-500 focus:outline-none"
                  value={newNumber} onChange={e => setNewNumber(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && quickAddTable()}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-zinc-400">Seats</label>
                <input
                  type="number" min={1}
                  className="w-20 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
                  value={newCapacity} onChange={e => setNewCapacity(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && quickAddTable()}
                />
              </div>
              <button
                onClick={quickAddTable} disabled={adding}
                className="rounded-lg bg-emerald-600 px-5 py-2 text-sm font-medium text-white hover:bg-emerald-500 disabled:opacity-50 transition-colors"
              >
                {adding ? <Loader2 className="h-4 w-4 animate-spin" /> : "Add Table"}
              </button>
              {addError && <span className="text-sm text-red-400">{addError}</span>}
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-20 text-zinc-500">Loading tables...</div>
        ) : (
          <>
            {activeTables.length > 0 && (
              <div className="mb-8">
                <h2 className="mb-4 text-lg font-semibold text-white">Active Tables</h2>
                <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                  {activeTables.map(table => (
                    <button
                      key={table.id}
                      onClick={() => table.session && router.push(`/host/pos/${table.session.id}`)}
                      className={`rounded-xl border p-4 text-left transition-all hover:scale-[1.02] active:scale-[0.98] ${statusColor(table.status)}`}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-lg font-bold text-white">Table {table.number}</span>
                        <span className={`text-xs font-medium rounded-full px-2 py-0.5 ${
                          table.status === "seated" ? "bg-amber-500/20 text-amber-400" :
                          table.status === "in_service" ? "bg-blue-500/20 text-blue-400" :
                          "bg-zinc-700 text-zinc-400"
                        }`}>
                          {table.status.replace("_", " ")}
                        </span>
                      </div>
                      {table.session && (
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2 text-sm text-zinc-300">
                            <Users className="h-3.5 w-3.5 text-zinc-500" />
                            {table.session.guestName || "Guest"} ({table.session.partySize})
                          </div>
                          {table.session.roomNumber && (
                            <div className="text-xs text-zinc-500">Room {table.session.roomNumber}</div>
                          )}
                          <div className="flex items-center justify-between pt-1">
                            <div className="flex items-center gap-1 text-xs text-zinc-500">
                              <Clock className="h-3 w-3" />
                              {getElapsed(table.session.seatedAt)}
                            </div>
                            {table.session.order && (
                              <div className="flex items-center gap-1 text-xs text-emerald-400">
                                <DollarSign className="h-3 w-3" />
                                £{table.session.order.total.toFixed(2)}
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeTables.length === 0 && (
              <div className="mb-8 rounded-xl border border-zinc-800 bg-zinc-900/50 p-12 text-center">
                <Monitor className="mx-auto mb-3 h-10 w-10 text-zinc-600" />
                <p className="text-zinc-400">No active tables</p>
                <p className="text-sm text-zinc-600 mt-1">Seat a guest or add a new table to start</p>
              </div>
            )}

            <div>
              <h2 className="mb-4 text-lg font-semibold text-zinc-400">Available Tables</h2>
              <div className="grid gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                {availableTables.map(table => (
                  <button
                    key={table.id}
                    onClick={() => quickSeatAndOpen(table.id)}
                    className="rounded-lg border border-zinc-800 bg-zinc-900/30 p-3 text-center hover:border-emerald-500/40 hover:bg-emerald-500/5 transition-all group"
                  >
                    <span className="text-sm font-medium text-zinc-500 group-hover:text-emerald-400">Table {table.number}</span>
                    <p className="text-xs text-zinc-600">{table.capacity} seats</p>
                    <p className="text-[10px] text-zinc-700 mt-1 group-hover:text-emerald-500/50">tap to open</p>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
