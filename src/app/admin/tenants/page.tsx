"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Plus, Search, Building2 } from "lucide-react"

export default function TenantsListPage() {
  const [tenants, setTenants] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")

  useEffect(() => {
    fetch("/api/admin/tenants").then((r) => r.json()).then(setTenants).finally(() => setLoading(false))
  }, [])

  const filtered = tenants.filter((t) =>
    t.name.toLowerCase().includes(search.toLowerCase()) ||
    t.slug.toLowerCase().includes(search.toLowerCase())
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="h-8 w-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Tenants</h1>
          <p className="text-sm text-zinc-500 mt-1">{tenants.length} restaurant{tenants.length !== 1 ? "s" : ""}</p>
        </div>
        <Link href="/admin/tenants/new"
          className="flex items-center gap-2 bg-indigo-500 text-white px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-indigo-400 transition-colors">
          <Plus className="h-4 w-4" /> New Restaurant
        </Link>
      </div>

      <div className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/50 px-3 py-2 max-w-sm">
        <Search className="h-4 w-4 text-zinc-500" />
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Search tenants..." className="bg-transparent text-sm text-zinc-300 placeholder:text-zinc-600 focus:outline-none flex-1" />
      </div>

      <div className="rounded-xl border border-zinc-800 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-900/50">
              <th className="text-left px-6 py-3 text-xs font-medium text-zinc-500 uppercase tracking-wider">Name</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-zinc-500 uppercase tracking-wider">Slug</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-zinc-500 uppercase tracking-wider">Type</th>
              <th className="text-center px-6 py-3 text-xs font-medium text-zinc-500 uppercase tracking-wider">Tables</th>
              <th className="text-center px-6 py-3 text-xs font-medium text-zinc-500 uppercase tracking-wider">Staff</th>
              <th className="text-center px-6 py-3 text-xs font-medium text-zinc-500 uppercase tracking-wider">Status</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-zinc-500 uppercase tracking-wider">Created</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((t) => (
              <tr key={t.id} className="border-b border-zinc-800/50 hover:bg-zinc-900/30 transition-colors cursor-pointer"
                onClick={() => window.location.href = `/admin/tenants/${t.id}`}>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-lg flex items-center justify-center text-xs font-bold text-white"
                      style={{ backgroundColor: t.primaryColor }}>
                      {t.name[0]}
                    </div>
                    <span className="text-sm font-medium text-zinc-200">{t.name}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-zinc-400">/{t.slug}</td>
                <td className="px-6 py-4">
                  <span className="text-xs px-2 py-1 rounded-full bg-zinc-800 text-zinc-300">
                    {t.isHotel ? "Hotel" : "Restaurant"}
                  </span>
                </td>
                <td className="px-6 py-4 text-center text-sm text-zinc-400">{t.tableCount}</td>
                <td className="px-6 py-4 text-center text-sm text-zinc-400">{t.staffCount}</td>
                <td className="px-6 py-4 text-center">
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    t.active ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"
                  }`}>
                    {t.active ? "Active" : "Disabled"}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-zinc-500">{new Date(t.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="px-6 py-12 text-center">
                  <Building2 className="h-8 w-8 text-zinc-700 mx-auto mb-2" />
                  <p className="text-sm text-zinc-500">No tenants found</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
