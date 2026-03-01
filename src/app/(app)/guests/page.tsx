"use client"

import { useEffect, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Search, Loader2, Crown, CheckCircle2, XCircle } from "lucide-react"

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

const PKG_SHORT: Record<string, string> = { dbb: "DBB", bb: "BB", full_board: "Full Board", room_only: "Room Only" }
const PKG_COLORS: Record<string, string> = { dbb: "warning", bb: "secondary", full_board: "success", room_only: "default" }

export default function GuestsPage() {
  const [guests, setGuests] = useState<Guest[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")

  useEffect(() => {
    fetch("/api/guests/in-house").then(r => r.json()).then(setGuests).finally(() => setLoading(false))
  }, [])

  const filtered = guests.filter(g => {
    if (!search) return true
    const q = search.toLowerCase()
    return g.roomNumber.toLowerCase().includes(q) || g.firstName.toLowerCase().includes(q) || g.lastName.toLowerCase().includes(q) || (PKG_SHORT[g.packageType] || "").toLowerCase().includes(q)
  })

  if (loading) return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-amber-500" /></div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">In-House Guests</h1>
          <p className="text-sm text-zinc-500">{guests.length} guests currently checked in</p>
        </div>
        <div className="flex h-10 items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-3">
          <Search className="h-4 w-4 text-zinc-500" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or room..." className="w-56 bg-transparent text-sm text-zinc-300 placeholder:text-zinc-600 focus:outline-none" />
        </div>
      </div>
      <Card className="border-zinc-800 bg-zinc-900/50">
        <CardContent className="p-0">
          <table className="w-full">
            <thead>
              <tr className="border-b border-zinc-800">
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-500">Room</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-500">Guest</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-500">Stay</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-500">Package</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-500">VIP</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-500">Charges</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/50">
              {filtered.map(g => (
                <tr key={g.id} className="transition-colors hover:bg-zinc-800/30">
                  <td className="px-6 py-4"><span className="rounded-md bg-zinc-800 px-2.5 py-1 text-sm font-bold text-amber-500">{g.roomNumber}</span></td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-medium text-zinc-200">{g.firstName} {g.lastName}</p>
                    {g.notes && <p className="text-xs text-zinc-500 mt-0.5">{g.notes}</p>}
                  </td>
                  <td className="px-6 py-4 text-sm text-zinc-400">
                    {new Date(g.checkIn).toLocaleDateString("en-GB", { day: "numeric", month: "short" })} - {new Date(g.checkOut).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                  </td>
                  <td className="px-6 py-4"><Badge variant={PKG_COLORS[g.packageType] as any}>{PKG_SHORT[g.packageType]}</Badge></td>
                  <td className="px-6 py-4">{g.vipStatus ? <Badge className="bg-amber-500/10 text-amber-500 border-0"><Crown className="mr-1 h-3 w-3" />{g.vipStatus}</Badge> : <span className="text-zinc-600">-</span>}</td>
                  <td className="px-6 py-4">
                    {g.chargingAllowed ? (
                      <span className="flex items-center gap-1 text-sm text-emerald-500"><CheckCircle2 className="h-3.5 w-3.5" /> {g.chargeLimitPerNight ? `£${g.chargeLimitPerNight}/night` : "Unlimited"}</span>
                    ) : (
                      <span className="flex items-center gap-1 text-sm text-red-400"><XCircle className="h-3.5 w-3.5" /> Blocked</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <p className="py-8 text-center text-zinc-500">No guests found</p>}
        </CardContent>
      </Card>
    </div>
  )
}
