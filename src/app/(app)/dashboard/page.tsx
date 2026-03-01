"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Users, Armchair, UtensilsCrossed, CreditCard, Crown, Loader2 } from "lucide-react"

interface Stats {
  inHouseGuests: number
  totalTables: number
  seatedTables: number
  activeCovers: number
  roomChargesToday: number
  roomChargesCount: number
  recentSessions: any[]
  vipGuests: any[]
}

const PKG_SHORT: Record<string, string> = { dbb: "DBB", bb: "BB", full_board: "Full Board", room_only: "Room Only" }

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch("/api/dashboard/stats")
      .then(r => r.json())
      .then(setStats)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <Loader2 className="h-8 w-8 animate-spin text-amber-500" />
    </div>
  )

  if (!stats) return null

  const statCards = [
    { label: "In-House Guests", value: String(stats.inHouseGuests), sub: "Currently checked in", icon: Users, color: "text-blue-500" },
    { label: "Tables Occupied", value: `${stats.seatedTables}/${stats.totalTables}`, sub: `${Math.round(stats.seatedTables / stats.totalTables * 100)}% capacity`, icon: Armchair, color: "text-amber-500" },
    { label: "Active Covers", value: String(stats.activeCovers), sub: "Guests currently dining", icon: UtensilsCrossed, color: "text-emerald-500" },
    { label: "Room Charges Today", value: `£${stats.roomChargesToday.toFixed(0)}`, sub: `${stats.roomChargesCount} charges posted`, icon: CreditCard, color: "text-purple-500" },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-sm text-zinc-500">Quarter House · Real-time overview</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <Card key={stat.label} className="border-zinc-800 bg-zinc-900/50">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-zinc-400">{stat.label}</CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{stat.value}</div>
              <p className="text-xs text-zinc-500">{stat.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-zinc-800 bg-zinc-900/50">
          <CardHeader>
            <CardTitle className="text-lg text-white">Recent Seating Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats.recentSessions.length === 0 && <p className="text-sm text-zinc-500 py-4 text-center">No recent activity</p>}
              {stats.recentSessions.map((s: any) => {
                const mins = Math.round((Date.now() - new Date(s.seatedAt).getTime()) / 60000)
                const timeAgo = mins < 60 ? `${mins}m ago` : `${Math.round(mins / 60)}h ago`
                return (
                  <div key={s.id} className="flex items-center justify-between rounded-lg bg-zinc-800/50 px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-md bg-amber-500/10 text-xs font-bold text-amber-500">
                        {s.guest?.roomNumber || "W"}
                      </span>
                      <div>
                        <p className="text-sm font-medium text-zinc-200">{s.guest ? `${s.guest.firstName} ${s.guest.lastName}` : (s.notes?.replace("Walk-in: ", "") || "Walk-in")}</p>
                        <p className="text-xs text-zinc-500">Table {s.table.number} · {timeAgo}</p>
                      </div>
                    </div>
                    <Badge className={s.status === "seated" ? "bg-amber-500/10 text-amber-500 border-0" : "bg-zinc-700/50 text-zinc-400 border-0"}>
                      {s.status === "seated" ? "Seated" : "Cleared"}
                    </Badge>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
        <Card className="border-zinc-800 bg-zinc-900/50">
          <CardHeader>
            <CardTitle className="text-lg text-white">VIP Guests In-House</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats.vipGuests.length === 0 && <p className="text-sm text-zinc-500 py-4 text-center">No VIP guests</p>}
              {stats.vipGuests.map((g: any) => (
                <div key={g.id} className="flex items-center justify-between rounded-lg bg-zinc-800/50 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-md bg-purple-500/10 text-xs font-bold text-purple-500">{g.roomNumber}</span>
                    <div>
                      <p className="text-sm font-medium text-zinc-200">{g.firstName} {g.lastName}</p>
                      <p className="text-xs text-zinc-500">{PKG_SHORT[g.packageType] || g.packageType}</p>
                    </div>
                  </div>
                  <Badge className="bg-amber-500/10 text-amber-500 border-0">{g.vipStatus}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
