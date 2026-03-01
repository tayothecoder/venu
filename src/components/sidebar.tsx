"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  Grid3X3,
  Users,
  Armchair,
  BarChart3,
  Settings,
  UtensilsCrossed,
  Receipt,
  CalendarDays,
  Palette,
} from "lucide-react"

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/bookings", label: "Bookings", icon: CalendarDays },
  { href: "/floor-plan", label: "Floor Plan", icon: Grid3X3 },
  { href: "/guests", label: "Guests", icon: Users },
  { href: "/seating", label: "Seating", icon: Armchair },
  { href: "/dashboard/checks", label: "Check Records", icon: Receipt },
  { href: "/reports", label: "Reports", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/settings/branding", label: "Branding", icon: Palette },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="fixed inset-y-0 left-0 z-50 w-64 border-r border-zinc-800 bg-zinc-950">
      <div className="flex h-16 items-center gap-3 border-b border-zinc-800 px-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500">
          <UtensilsCrossed className="h-5 w-5 text-zinc-950" />
        </div>
        <div>
          <h1 className="text-lg font-bold tracking-tight text-white">Venu</h1>
          <p className="text-[10px] uppercase tracking-widest text-zinc-500">Restaurant Platform</p>
        </div>
      </div>
      <nav className="flex flex-col gap-1 p-4">
        {navItems.map((item) => {
          const active = pathname === item.href || (item.href !== "/dashboard" && pathname?.startsWith(item.href))
          return (
            <Link key={item.href} href={item.href}
              className={cn("flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                active ? "bg-amber-500/10 text-amber-500" : "text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200"
              )}>
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
