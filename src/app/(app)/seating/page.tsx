import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Plus, Clock } from "lucide-react"

const activeSessions = [
  { table: "T-2", guest: "Mr. Thompson", room: "412", party: 2, time: "18:32", status: "Seated", charge: true },
  { table: "T-3", guest: "Mrs. Garcia", room: "218", party: 3, time: "18:15", status: "In Service", charge: true },
  { table: "T-5", guest: "Mr. Chen", room: "302", party: 6, time: "17:45", status: "In Service", charge: true },
  { table: "T-8", guest: "Al-Rashid Party", room: "501", party: 8, time: "18:00", status: "In Service", charge: true },
  { table: "T-11", guest: "Tanaka Group", room: "330", party: 10, time: "17:30", status: "Dessert", charge: false },
]

export default function SeatingPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Seating Management</h1>
          <p className="text-sm text-zinc-500">5 active sessions · 18 of 32 tables occupied</p>
        </div>
        <Button className="bg-amber-500 text-zinc-950 hover:bg-amber-400">
          <Plus className="mr-2 h-4 w-4" /> New Seating
        </Button>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {activeSessions.map((s) => (
          <Card key={s.table} className="border-zinc-800 bg-zinc-900/50">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold text-amber-500">{s.table}</span>
                <Badge variant="secondary">{s.party} pax</Badge>
              </div>
              <Badge variant={s.status === "Seated" ? "default" : s.status === "Dessert" ? "warning" : "success"}>
                {s.status}
              </Badge>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-sm font-medium text-zinc-200">{s.guest}</p>
                <p className="text-xs text-zinc-500">Room {s.room}</p>
              </div>
              <div className="flex items-center gap-1 text-xs text-zinc-500">
                <Clock className="h-3 w-3" /> Seated at {s.time}
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="flex-1 border-zinc-700 text-zinc-400">
                  Add Charge
                </Button>
                <Button variant="outline" size="sm" className="flex-1 border-zinc-700 text-zinc-400">
                  Clear Table
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
