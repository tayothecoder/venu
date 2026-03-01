"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Building2, CalendarDays, DollarSign, Plus, ArrowRight } from "lucide-react"

interface Stats {
  tenantCount: number
  activeBookings: number
  totalRevenue: number
  recentBookings: any[]
  recentTenants: any[]
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch("/api/admin/stats").then((r) => r.json()).then(setStats).finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="h-8 w-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!stats) return null

  const cards = [
    { label: "Total Tenants", value: stats.tenantCount, icon: Building2, color: "indigo" },
    { label: "Active Bookings Today", value: stats.activeBookings, icon: CalendarDays, color: "emerald" },
    { label: "Total Revenue", value: `£${stats.totalRevenue.toLocaleString("en-GB", { minimumFractionDigits: 2 })}`, icon: DollarSign, color: "amber" },
  ]

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-sm text-zinc-500 mt-1">Overview of all tenants and activity</p>
        </div>
        <Link href="/admin/tenants/new"
          className="flex items-center gap-2 bg-indigo-500 text-white px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-indigo-400 transition-colors">
          <Plus className="h-4 w-4" /> New Restaurant
        </Link>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {cards.map((card) => (
          <div key={card.label} className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-zinc-500">{card.label}</span>
              <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${
                card.color === "indigo" ? "bg-indigo-500/10" : card.color === "emerald" ? "bg-emerald-500/10" : "bg-amber-500/10"
              }`}>
                <card.icon className={`h-5 w-5 ${
                  card.color === "indigo" ? "text-indigo-400" : card.color === "emerald" ? "text-emerald-400" : "text-amber-400"
                }`} />
              </div>
            </div>
            <p className="text-3xl font-bold text-white">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">Recent Tenants</h2>
            <Link href="/admin/tenants" className="text-sm text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="space-y-3">
            {stats.recentTenants.map((t: any) => (
              <Link key={t.id} href={`/admin/tenants/${t.id}`}
                className="flex items-center justify-between rounded-lg p-3 hover:bg-zinc-800/50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg flex items-center justify-center text-xs font-bold text-white"
                    style={{ backgroundColor: t.primaryColor }}>
                    {t.name[0]}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-zinc-200">{t.name}</p>
                    <p className="text-xs text-zinc-500">/{t.slug}</p>
                  </div>
                </div>
                <span className="text-xs text-zinc-600">{new Date(t.createdAt).toLocaleDateString()}</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Recent Bookings</h2>
          <div className="space-y-3">
            {stats.recentBookings.map((b: any) => (
              <div key={b.id} className="flex items-center justify-between rounded-lg p-3 hover:bg-zinc-800/50">
                <div>
                  <p className="text-sm font-medium text-zinc-200">{b.customerName}</p>
                  <p className="text-xs text-zinc-500">{b.tenant?.name} · Party of {b.partySize}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-zinc-400">{b.timeSlot}</p>
                  <p className="text-xs text-zinc-600">{new Date(b.date).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
