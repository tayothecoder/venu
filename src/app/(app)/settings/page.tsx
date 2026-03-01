import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-sm text-zinc-500">Venue configuration and integrations</p>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border-zinc-800 bg-zinc-900/50">
          <CardHeader>
            <CardTitle className="text-lg text-white">PMS Integration</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between rounded-lg bg-zinc-800/50 px-4 py-3">
              <div>
                <p className="text-sm font-medium text-zinc-200">Opera PMS</p>
                <p className="text-xs text-zinc-500">Connected via REST API</p>
              </div>
              <span className="flex items-center gap-1.5 text-xs text-emerald-500">
                <span className="h-2 w-2 rounded-full bg-emerald-500" /> Connected
              </span>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-zinc-800/50 px-4 py-3">
              <div>
                <p className="text-sm font-medium text-zinc-200">Sync Interval</p>
                <p className="text-xs text-zinc-500">Guest data refresh rate</p>
              </div>
              <span className="text-sm text-zinc-400">Every 5 minutes</span>
            </div>
          </CardContent>
        </Card>
        <Card className="border-zinc-800 bg-zinc-900/50">
          <CardHeader>
            <CardTitle className="text-lg text-white">Venue Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { label: "Venue Name", value: "Quarter House" },
              { label: "Hotel", value: "Hilton TECA Aberdeen" },
              { label: "Total Tables", value: "32" },
              { label: "Max Capacity", value: "128 covers" },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between">
                <span className="text-sm text-zinc-400">{item.label}</span>
                <span className="text-sm font-medium text-zinc-200">{item.value}</span>
              </div>
            ))}
            <Button variant="outline" className="w-full border-zinc-700 text-zinc-400 mt-2">
              Edit Venue
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
