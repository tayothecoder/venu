"use client"

import { BarChart3 } from "lucide-react"

export default function AnalyticsPage() {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center">
        <BarChart3 className="h-12 w-12 text-zinc-700 mx-auto mb-3" />
        <h2 className="text-lg font-semibold text-zinc-400">Analytics</h2>
        <p className="text-sm text-zinc-600 mt-1">Coming soon</p>
      </div>
    </div>
  )
}
