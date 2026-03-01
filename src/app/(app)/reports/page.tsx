import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Reports & Analytics</h1>
        <p className="text-sm text-zinc-500">Operational insights and revenue tracking</p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {[
          { title: "Tonight's Revenue", value: "$4,280", sub: "32 covers" },
          { title: "Avg. Spend per Cover", value: "$133.75", sub: "+8% vs last week" },
          { title: "Room Charge Rate", value: "78%", sub: "25 of 32 charged to room" },
        ].map((s) => (
          <Card key={s.title} className="border-zinc-800 bg-zinc-900/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-zinc-400">{s.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">{s.value}</div>
              <p className="text-xs text-zinc-500 mt-1">{s.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card className="border-zinc-800 bg-zinc-900/50">
        <CardHeader>
          <CardTitle className="text-lg text-white">Package Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              { pkg: "Full Board", pct: 35, count: 44 },
              { pkg: "Dinner, Bed & Breakfast", pct: 30, count: 38 },
              { pkg: "Bed & Breakfast", pct: 20, count: 25 },
              { pkg: "Room Only", pct: 15, count: 20 },
            ].map((p) => (
              <div key={p.pkg} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-zinc-300">{p.pkg}</span>
                  <span className="text-zinc-500">{p.count} guests ({p.pct}%)</span>
                </div>
                <div className="h-2 rounded-full bg-zinc-800">
                  <div className="h-full rounded-full bg-amber-500" style={{ width: `${p.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
