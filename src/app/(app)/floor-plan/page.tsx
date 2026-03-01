"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Loader2, X, Clock, Users, Crown, Plus, Trash2 } from "lucide-react"

interface TableWithSession {
  id: string
  number: number
  capacity: number
  status: string
  xPosition: number
  yPosition: number
  sessions: {
    id: string
    partySize: number
    seatedAt: string
    guest: { firstName: string; lastName: string; roomNumber: string; packageType: string; vipStatus: string | null } | null
  }[]
}

const statusColors: Record<string, string> = {
  available: "bg-emerald-500/20 border-emerald-500/40 hover:border-emerald-500",
  seated: "bg-amber-500/20 border-amber-500/40 hover:border-amber-500",
  in_service: "bg-blue-500/20 border-blue-500/40 hover:border-blue-500",
  clearing: "bg-zinc-500/20 border-zinc-600 hover:border-zinc-500",
}
const statusTextColors: Record<string, string> = {
  available: "text-emerald-400", seated: "text-amber-400", in_service: "text-blue-400", clearing: "text-zinc-400",
}
const statusLabels: Record<string, string> = { available: "Available", seated: "Seated", in_service: "In Service", clearing: "Clearing" }
const PKG_SHORT: Record<string, string> = { dbb: "DBB", bb: "BB", full_board: "Full Board", room_only: "Room Only" }

export default function FloorPlanPage() {
  const [tables, setTables] = useState<TableWithSession[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<TableWithSession | null>(null)
  const [clearing, setClearing] = useState(false)
  const [showAdd, setShowAdd] = useState(false)
  const [newTable, setNewTable] = useState({ number: 0, capacity: 2 })
  const [addError, setAddError] = useState("")
  const [adding, setAdding] = useState(false)

  const loadTables = () => {
    fetch("/api/tables").then(r => r.json()).then(setTables).finally(() => setLoading(false))
  }

  useEffect(() => { loadTables() }, [])

  const addTable = async () => {
    setAdding(true)
    setAddError("")
    const res = await fetch("/api/tables/manage", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newTable),
    })
    if (!res.ok) {
      const data = await res.json()
      setAddError(data.error || "Failed to add table")
      setAdding(false)
      return
    }
    setShowAdd(false)
    setNewTable({ number: 0, capacity: 2 })
    setAdding(false)
    loadTables()
  }

  const deleteTable = async (tableId: string) => {
    const res = await fetch(`/api/tables/manage?id=${tableId}`, { method: "DELETE" })
    if (!res.ok) {
      const data = await res.json()
      alert(data.error || "Failed to delete table")
      return
    }
    setSelected(null)
    loadTables()
  }

  const clearTable = async (tableId: string) => {
    setClearing(true)
    await fetch(`/api/tables/${tableId}/clear`, { method: "POST" })
    setSelected(null)
    setClearing(false)
    loadTables()
  }

  if (loading) return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-amber-500" /></div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Floor Plan</h1>
          <p className="text-sm text-zinc-500">Quarter House - {tables.filter(t => t.status === "available").length} of {tables.length} tables available</p>
        </div>
        <div className="flex items-center gap-4">
          {Object.entries(statusLabels).map(([key, label]) => (
            <div key={key} className="flex items-center gap-2">
              <div className={`h-3 w-3 rounded-full ${statusColors[key].split(" ")[0]}`} />
              <span className="text-xs text-zinc-400">{label}</span>
            </div>
          ))}
          <Button onClick={() => setShowAdd(!showAdd)} variant="outline" className="ml-2 border-zinc-700 text-zinc-300 hover:bg-zinc-800">
            <Plus className="mr-1 h-4 w-4" /> Add Table
          </Button>
        </div>
      </div>

      {showAdd && (
        <Card className="border-zinc-800 bg-zinc-900/50">
          <CardContent className="p-4">
            <div className="flex items-end gap-4">
              <div className="space-y-1">
                <label className="text-xs text-zinc-500">Table Number</label>
                <input type="number" min={1} className="w-24 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white" value={newTable.number || ""} onChange={e => setNewTable(t => ({ ...t, number: parseInt(e.target.value) || 0 }))} />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-zinc-500">Capacity</label>
                <input type="number" min={1} className="w-24 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white" value={newTable.capacity} onChange={e => setNewTable(t => ({ ...t, capacity: parseInt(e.target.value) || 2 }))} />
              </div>
              <Button onClick={addTable} disabled={adding || !newTable.number} className="bg-emerald-600 hover:bg-emerald-500 text-white">
                {adding ? <Loader2 className="h-4 w-4 animate-spin" /> : "Add"}
              </Button>
              <Button onClick={() => { setShowAdd(false); setAddError("") }} variant="ghost" className="text-zinc-400">Cancel</Button>
              {addError && <span className="text-sm text-red-400">{addError}</span>}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-3">
        {tables.map(table => {
          const session = table.sessions[0]
          const guest = session?.guest
          return (
            <button
              key={table.id}
              onClick={() => setSelected(table)}
              className={`relative flex flex-col items-center justify-center rounded-xl border p-3 min-h-[90px] transition-all active:scale-[0.97] ${statusColors[table.status]} ${selected?.id === table.id ? "ring-2 ring-amber-500" : ""}`}
            >
              <span className={`text-lg font-bold ${statusTextColors[table.status]}`}>T{table.number}</span>
              <span className="text-[10px] text-zinc-500">{table.capacity} seats</span>
              {guest && (
                <span className="text-[10px] text-zinc-400 mt-0.5 truncate max-w-full">{guest.firstName[0]}. {guest.lastName}</span>
              )}
              {guest && <span className="text-[10px] text-zinc-500">Rm {guest.roomNumber}</span>}
              {guest?.vipStatus && (
                <Crown className="absolute top-1 right-1 h-3 w-3 text-amber-500" />
              )}
            </button>
          )
        })}
      </div>

      {/* Detail panel */}
      {selected && (
        <Card className="border-zinc-800 bg-zinc-900/50">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg text-white">Table {selected.number}</CardTitle>
            <button onClick={() => setSelected(null)} className="text-zinc-500 hover:text-white"><X className="h-5 w-5" /></button>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-4">
              <Badge className={`${statusColors[selected.status].split(" ")[0]} ${statusTextColors[selected.status]} border-0`}>{statusLabels[selected.status]}</Badge>
              <span className="text-sm text-zinc-400">{selected.capacity} seats</span>
            </div>
            {selected.sessions[0] && (
              <>
                {selected.sessions[0].guest ? (
                  <div className="rounded-lg bg-zinc-800/50 p-4 space-y-2">
                    <p className="text-sm font-medium text-white">{selected.sessions[0].guest.firstName} {selected.sessions[0].guest.lastName}</p>
                    <p className="text-xs text-zinc-400">Room {selected.sessions[0].guest.roomNumber} · {PKG_SHORT[selected.sessions[0].guest.packageType]}</p>
                    <div className="flex items-center gap-3 text-xs text-zinc-500">
                      <span className="flex items-center gap-1"><Users className="h-3 w-3" /> Party of {selected.sessions[0].partySize}</span>
                      <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {Math.round((Date.now() - new Date(selected.sessions[0].seatedAt).getTime()) / 60000)}m</span>
                    </div>
                    {selected.sessions[0].guest.vipStatus && (
                      <Badge className="bg-amber-500/10 text-amber-500 border-0"><Crown className="mr-1 h-3 w-3" />{selected.sessions[0].guest.vipStatus}</Badge>
                    )}
                  </div>
                ) : (
                  <div className="rounded-lg bg-zinc-800/50 p-4">
                    <p className="text-sm text-zinc-300">Walk-in · Party of {selected.sessions[0].partySize}</p>
                    <p className="text-xs text-zinc-500 mt-1">Seated {Math.round((Date.now() - new Date(selected.sessions[0].seatedAt).getTime()) / 60000)}m ago</p>
                  </div>
                )}
                <Button onClick={() => clearTable(selected.id)} disabled={clearing} variant="outline" className="w-full border-zinc-700 text-zinc-300 hover:bg-zinc-800">
                  {clearing ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Clearing…</> : "Clear Table"}
                </Button>
              </>
            )}
            {selected.status === "available" && (
              <div className="space-y-2">
                <p className="text-sm text-zinc-500 text-center py-2">Table is available</p>
                <Button onClick={() => deleteTable(selected.id)} variant="outline" className="w-full border-red-900/50 text-red-400 hover:bg-red-950/50 hover:text-red-300">
                  <Trash2 className="mr-2 h-4 w-4" /> Remove Table
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
