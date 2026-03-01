"use client"

import { Settings } from "lucide-react"

export default function AdminSettingsPage() {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center">
        <Settings className="h-12 w-12 text-zinc-700 mx-auto mb-3" />
        <h2 className="text-lg font-semibold text-zinc-400">Admin Settings</h2>
        <p className="text-sm text-zinc-600 mt-1">Coming soon</p>
      </div>
    </div>
  )
}
