"use client"

import { Bell, Search } from "lucide-react"
import { Badge } from "@/components/ui/badge"

export function TopBar() {
  return (
    <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-zinc-800 bg-zinc-950/80 px-6 backdrop-blur-sm">
      <div className="flex items-center gap-4">
        <h2 className="text-lg font-semibold text-white">Quarter House · Hilton TECA Aberdeen</h2>
        <Badge variant="success">Live</Badge>
      </div>
      <div className="flex items-center gap-4">
        <div className="flex h-9 items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-3">
          <Search className="h-4 w-4 text-zinc-500" />
          <input
            type="text"
            placeholder="Search guests, rooms..."
            className="w-48 bg-transparent text-sm text-zinc-300 placeholder:text-zinc-600 focus:outline-none"
          />
        </div>
        <button className="relative rounded-lg p-2 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200">
          <Bell className="h-5 w-5" />
          <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-amber-500" />
        </button>
      </div>
    </header>
  )
}
