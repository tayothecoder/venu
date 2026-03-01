"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Loader2, Save, Trash2, Plus, X, UserPlus, Power } from "lucide-react"

const TABS = ["branding", "venues", "menu", "staff", "bookings", "settings", "danger"] as const
type Tab = typeof TABS[number]

export default function ManageTenantPage() {
  const params = useParams()
  const router = useRouter()
  const [tenant, setTenant] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [tab, setTab] = useState<Tab>("branding")
  const [msg, setMsg] = useState("")

  const load = () => {
    fetch(`/api/admin/tenants/${params.id}`).then((r) => r.json()).then(setTenant).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [params.id])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="h-8 w-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!tenant) return <p className="text-zinc-400">Tenant not found</p>

  const save = async (data: any) => {
    setSaving(true)
    setMsg("")
    const res = await fetch(`/api/admin/tenants/${params.id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data),
    })
    if (res.ok) {
      const updated = await res.json()
      setTenant((t: any) => ({ ...t, ...updated }))
      setMsg("Saved")
      setTimeout(() => setMsg(""), 2000)
    }
    setSaving(false)
  }

  const inputCls = "w-full rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-2.5 text-sm text-zinc-200 placeholder:text-zinc-600 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
  const labelCls = "text-sm font-medium text-zinc-300"
  const tabCls = (t: Tab) => `px-4 py-2 text-sm font-medium rounded-lg transition-colors ${tab === t ? "bg-indigo-500/10 text-indigo-400" : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50"}`

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link href="/admin/tenants" className="flex items-center gap-2 text-sm text-zinc-400 hover:text-zinc-200 mb-2">
            <ArrowLeft className="h-4 w-4" /> Back to Tenants
          </Link>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg flex items-center justify-center text-sm font-bold text-white"
              style={{ backgroundColor: tenant.primaryColor }}>{tenant.name[0]}</div>
            <div>
              <h1 className="text-2xl font-bold text-white">{tenant.name}</h1>
              <p className="text-sm text-zinc-500">/{tenant.slug} · {tenant.isHotel ? "Hotel" : "Restaurant"}</p>
            </div>
          </div>
        </div>
        {msg && <span className="text-sm text-emerald-400">{msg}</span>}
      </div>

      <div className="flex gap-2 border-b border-zinc-800 pb-2">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)} className={tabCls(t)}>
            {t[0].toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {tab === "branding" && <BrandingTab tenant={tenant} save={save} saving={saving} inputCls={inputCls} labelCls={labelCls} />}
      {tab === "venues" && <VenuesTab tenant={tenant} reload={load} />}
      {tab === "menu" && <MenuTab tenant={tenant} reload={load} />}
      {tab === "staff" && <StaffTab tenant={tenant} reload={load} />}
      {tab === "bookings" && <BookingsTab tenant={tenant} />}
      {tab === "settings" && <SettingsTab tenant={tenant} save={save} saving={saving} inputCls={inputCls} labelCls={labelCls} />}
      {tab === "danger" && <DangerTab tenant={tenant} save={save} />}
    </div>
  )
}

function BrandingTab({ tenant, save, saving, inputCls, labelCls }: any) {
  const [form, setForm] = useState({
    name: tenant.name, slug: tenant.slug, logo: tenant.logo || "",
    primaryColor: tenant.primaryColor, secondaryColor: tenant.secondaryColor,
    phone: tenant.phone || "", email: tenant.email || "", website: tenant.website || "",
    address: tenant.address || "", city: tenant.city || "", postcode: tenant.postcode || "",
    description: tenant.description || "",
  })

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className={labelCls}>Business Name</label>
          <input className={inputCls} value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
        </div>
        <div className="space-y-1.5">
          <label className={labelCls}>Slug</label>
          <input className={inputCls} value={form.slug} onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))} />
        </div>
      </div>
      <div className="space-y-1.5">
        <label className={labelCls}>Description</label>
        <input className={inputCls} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
      </div>
      <div className="space-y-1.5">
        <label className={labelCls}>Logo URL</label>
        <input className={inputCls} value={form.logo} onChange={(e) => setForm((f) => ({ ...f, logo: e.target.value }))} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className={labelCls}>Primary Color</label>
          <div className="flex gap-2 items-center">
            <input type="color" value={form.primaryColor} onChange={(e) => setForm((f) => ({ ...f, primaryColor: e.target.value }))} className="h-10 w-10 rounded border border-zinc-800 bg-transparent cursor-pointer" />
            <input className={inputCls} value={form.primaryColor} onChange={(e) => setForm((f) => ({ ...f, primaryColor: e.target.value }))} />
          </div>
        </div>
        <div className="space-y-1.5">
          <label className={labelCls}>Secondary Color</label>
          <div className="flex gap-2 items-center">
            <input type="color" value={form.secondaryColor} onChange={(e) => setForm((f) => ({ ...f, secondaryColor: e.target.value }))} className="h-10 w-10 rounded border border-zinc-800 bg-transparent cursor-pointer" />
            <input className={inputCls} value={form.secondaryColor} onChange={(e) => setForm((f) => ({ ...f, secondaryColor: e.target.value }))} />
          </div>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-1.5"><label className={labelCls}>Phone</label><input className={inputCls} value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} /></div>
        <div className="space-y-1.5"><label className={labelCls}>Email</label><input className={inputCls} value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} /></div>
        <div className="space-y-1.5"><label className={labelCls}>Website</label><input className={inputCls} value={form.website} onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))} /></div>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-1.5"><label className={labelCls}>Address</label><input className={inputCls} value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} /></div>
        <div className="space-y-1.5"><label className={labelCls}>City</label><input className={inputCls} value={form.city} onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))} /></div>
        <div className="space-y-1.5"><label className={labelCls}>Postcode</label><input className={inputCls} value={form.postcode} onChange={(e) => setForm((f) => ({ ...f, postcode: e.target.value }))} /></div>
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-6">
        <h3 className="text-sm font-semibold text-zinc-400 mb-3">Booking Page Preview</h3>
        <div className="rounded-lg p-4" style={{ backgroundColor: form.secondaryColor }}>
          <div className="flex items-center gap-3 mb-3">
            <div className="h-10 w-10 rounded-lg flex items-center justify-center text-sm font-bold text-white" style={{ backgroundColor: form.primaryColor }}>{form.name?.[0] || "?"}</div>
            <div>
              <p className="font-semibold" style={{ color: form.primaryColor }}>{form.name || "Restaurant Name"}</p>
              <p className="text-xs text-zinc-400">{form.description || "Description"}</p>
            </div>
          </div>
          <div className="h-8 rounded" style={{ backgroundColor: form.primaryColor, opacity: 0.2 }} />
        </div>
      </div>

      <button onClick={() => save(form)} disabled={saving}
        className="flex items-center gap-2 bg-indigo-500 text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-indigo-400 transition-colors disabled:opacity-50">
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save Changes
      </button>
    </div>
  )
}

function VenuesTab({ tenant, reload }: any) {
  const venue = tenant.venues?.[0]
  const [adding, setAdding] = useState(false)
  const [newTable, setNewTable] = useState({ number: 0, capacity: 2, xPosition: 0, yPosition: 0 })
  const [saving, setSaving] = useState(false)

  const addTable = async () => {
    setSaving(true)
    await fetch(`/api/admin/tenants/${tenant.id}/tables`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tables: [newTable] }),
    })
    setSaving(false)
    setAdding(false)
    reload()
  }

  if (!venue) return <p className="text-zinc-400">No venue found</p>

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
        <h3 className="text-lg font-semibold text-white mb-4">{venue.name}</h3>
        <p className="text-sm text-zinc-400">Type: {venue.type} · Tables: {venue.tables?.length || 0}</p>
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">Tables</h3>
          <button onClick={() => setAdding(!adding)}
            className="flex items-center gap-2 text-sm text-indigo-400 hover:text-indigo-300">
            {adding ? <><X className="h-4 w-4" /> Cancel</> : <><Plus className="h-4 w-4" /> Add Table</>}
          </button>
        </div>

        {adding && (
          <div className="flex gap-3 items-end mb-4 p-3 rounded-lg bg-zinc-800/50">
            <div className="space-y-1"><label className="text-xs text-zinc-500">Number</label><input type="number" className="w-20 rounded border border-zinc-700 bg-zinc-900 px-2 py-1.5 text-sm text-zinc-200" value={newTable.number} onChange={(e) => setNewTable((t) => ({ ...t, number: parseInt(e.target.value) || 0 }))} /></div>
            <div className="space-y-1"><label className="text-xs text-zinc-500">Capacity</label><input type="number" className="w-20 rounded border border-zinc-700 bg-zinc-900 px-2 py-1.5 text-sm text-zinc-200" value={newTable.capacity} onChange={(e) => setNewTable((t) => ({ ...t, capacity: parseInt(e.target.value) || 2 }))} /></div>
            <div className="space-y-1"><label className="text-xs text-zinc-500">X</label><input type="number" className="w-20 rounded border border-zinc-700 bg-zinc-900 px-2 py-1.5 text-sm text-zinc-200" value={newTable.xPosition} onChange={(e) => setNewTable((t) => ({ ...t, xPosition: parseFloat(e.target.value) || 0 }))} /></div>
            <div className="space-y-1"><label className="text-xs text-zinc-500">Y</label><input type="number" className="w-20 rounded border border-zinc-700 bg-zinc-900 px-2 py-1.5 text-sm text-zinc-200" value={newTable.yPosition} onChange={(e) => setNewTable((t) => ({ ...t, yPosition: parseFloat(e.target.value) || 0 }))} /></div>
            <button onClick={addTable} disabled={saving} className="bg-indigo-500 text-white px-4 py-1.5 rounded text-sm font-medium hover:bg-indigo-400 disabled:opacity-50">
              {saving ? "..." : "Add"}
            </button>
          </div>
        )}

        <div className="grid grid-cols-2 gap-6">
          <div>
            <table className="w-full">
              <thead>
                <tr className="text-xs text-zinc-500 border-b border-zinc-800">
                  <th className="text-left py-2 px-2">#</th>
                  <th className="text-left py-2 px-2">Capacity</th>
                  <th className="text-left py-2 px-2">Position</th>
                  <th className="text-left py-2 px-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {venue.tables?.map((t: any) => (
                  <tr key={t.id} className="border-b border-zinc-800/50 text-sm">
                    <td className="py-2 px-2 text-zinc-200">{t.number}</td>
                    <td className="py-2 px-2 text-zinc-400">{t.capacity}</td>
                    <td className="py-2 px-2 text-zinc-500">{t.xPosition},{t.yPosition}</td>
                    <td className="py-2 px-2"><span className={`text-xs px-2 py-0.5 rounded-full ${t.status === "available" ? "bg-emerald-500/10 text-emerald-400" : "bg-amber-500/10 text-amber-400"}`}>{t.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="relative rounded-lg border border-zinc-800 bg-zinc-950 aspect-square">
            {venue.tables?.map((t: any) => (
              <div key={t.id} className="absolute w-6 h-6 rounded flex items-center justify-center text-[10px] font-bold text-white transform -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${t.xPosition}%`, top: `${t.yPosition}%`, backgroundColor: t.status === "available" ? "#22c55e" : "#f59e0b" }}>
                {t.number}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function MenuTab({ tenant, reload }: any) {
  const venue = tenant.venues?.[0]
  const items = venue?.menuItems || []
  const [adding, setAdding] = useState(false)
  const [bulk, setBulk] = useState("")
  const [newItem, setNewItem] = useState({ name: "", category: "", price: 0, routeTo: "kitchen" })
  const [saving, setSaving] = useState(false)

  const categories = [...new Set(items.map((i: any) => i.category))]

  const addItem = async () => {
    setSaving(true)
    await fetch(`/api/admin/tenants/${tenant.id}/menu`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: [newItem] }),
    })
    setSaving(false)
    setAdding(false)
    reload()
  }

  const bulkImport = async () => {
    const lines = bulk.trim().split("\n").filter(Boolean)
    const parsed = lines.map((line) => {
      const [name, category, price, routeTo] = line.split(",").map((s) => s.trim())
      return { name, category, price: parseFloat(price) || 0, routeTo: routeTo || "kitchen" }
    }).filter((i) => i.name && i.category)
    if (!parsed.length) return
    setSaving(true)
    await fetch(`/api/admin/tenants/${tenant.id}/menu`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: parsed }),
    })
    setSaving(false)
    setBulk("")
    reload()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white">{items.length} items</h3>
        <button onClick={() => setAdding(!adding)} className="flex items-center gap-2 text-sm text-indigo-400 hover:text-indigo-300">
          {adding ? <><X className="h-4 w-4" /> Cancel</> : <><Plus className="h-4 w-4" /> Add Item</>}
        </button>
      </div>

      {adding && (
        <div className="space-y-4 p-4 rounded-lg border border-zinc-800 bg-zinc-900/50">
          <div className="flex gap-3 items-end">
            <div className="flex-1 space-y-1"><label className="text-xs text-zinc-500">Name</label><input className="w-full rounded border border-zinc-700 bg-zinc-900 px-2 py-1.5 text-sm text-zinc-200" value={newItem.name} onChange={(e) => setNewItem((i) => ({ ...i, name: e.target.value }))} /></div>
            <div className="w-32 space-y-1"><label className="text-xs text-zinc-500">Category</label><input className="w-full rounded border border-zinc-700 bg-zinc-900 px-2 py-1.5 text-sm text-zinc-200" value={newItem.category} onChange={(e) => setNewItem((i) => ({ ...i, category: e.target.value }))} /></div>
            <div className="w-20 space-y-1"><label className="text-xs text-zinc-500">Price</label><input type="number" step="0.01" className="w-full rounded border border-zinc-700 bg-zinc-900 px-2 py-1.5 text-sm text-zinc-200" value={newItem.price} onChange={(e) => setNewItem((i) => ({ ...i, price: parseFloat(e.target.value) || 0 }))} /></div>
            <div className="w-24 space-y-1"><label className="text-xs text-zinc-500">Route</label><select className="w-full rounded border border-zinc-700 bg-zinc-900 px-2 py-1.5 text-sm text-zinc-200" value={newItem.routeTo} onChange={(e) => setNewItem((i) => ({ ...i, routeTo: e.target.value }))}><option value="kitchen">Kitchen</option><option value="bar">Bar</option></select></div>
            <button onClick={addItem} disabled={saving} className="bg-indigo-500 text-white px-4 py-1.5 rounded text-sm font-medium hover:bg-indigo-400 disabled:opacity-50">{saving ? "..." : "Add"}</button>
          </div>
          <div className="space-y-2">
            <label className="text-xs text-zinc-500">Bulk Import (name, category, price, routeTo - one per line)</label>
            <textarea className="w-full rounded border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-200 h-24" value={bulk} onChange={(e) => setBulk(e.target.value)} placeholder="Margherita, pizza, 12, kitchen&#10;Espresso, hot_beverages, 3, bar" />
            <button onClick={bulkImport} disabled={saving || !bulk.trim()} className="bg-zinc-700 text-zinc-200 px-4 py-1.5 rounded text-sm font-medium hover:bg-zinc-600 disabled:opacity-50">Import</button>
          </div>
        </div>
      )}

      {categories.map((cat: any) => (
        <div key={cat} className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
          <h4 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-3">{cat.replace(/_/g, " ")}</h4>
          <div className="space-y-1">
            {items.filter((i: any) => i.category === cat).map((i: any) => (
              <div key={i.id} className="flex items-center justify-between py-1.5 px-2 rounded hover:bg-zinc-800/50">
                <div className="flex items-center gap-3">
                  <span className={`h-2 w-2 rounded-full ${i.available ? "bg-emerald-400" : "bg-zinc-600"}`} />
                  <span className="text-sm text-zinc-200">{i.name}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-xs text-zinc-500">{i.routeTo}</span>
                  <span className="text-sm text-zinc-300">£{i.price.toFixed(2)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function StaffTab({ tenant, reload }: any) {
  const [adding, setAdding] = useState(false)
  const [form, setForm] = useState({ name: "", email: "", role: "host", password: "" })
  const [saving, setSaving] = useState(false)
  const [result, setResult] = useState<any>(null)

  const addStaff = async () => {
    setSaving(true)
    const res = await fetch(`/api/admin/tenants/${tenant.id}/staff`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })
    const data = await res.json()
    if (res.ok) { setResult(data); reload() }
    setSaving(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white">{tenant.staff?.length || 0} staff members</h3>
        <button onClick={() => { setAdding(!adding); setResult(null) }} className="flex items-center gap-2 text-sm text-indigo-400 hover:text-indigo-300">
          {adding ? <><X className="h-4 w-4" /> Cancel</> : <><UserPlus className="h-4 w-4" /> Add Staff</>}
        </button>
      </div>

      {adding && (
        <div className="p-4 rounded-lg border border-zinc-800 bg-zinc-900/50 space-y-3">
          {result && (
            <div className="rounded-lg bg-emerald-500/10 p-3 text-sm text-emerald-400">
              Created! Password: <span className="font-mono">{result.password}</span>
            </div>
          )}
          <div className="flex gap-3 items-end">
            <div className="flex-1 space-y-1"><label className="text-xs text-zinc-500">Name</label><input className="w-full rounded border border-zinc-700 bg-zinc-900 px-2 py-1.5 text-sm text-zinc-200" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} /></div>
            <div className="flex-1 space-y-1"><label className="text-xs text-zinc-500">Email</label><input className="w-full rounded border border-zinc-700 bg-zinc-900 px-2 py-1.5 text-sm text-zinc-200" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} /></div>
            <div className="w-28 space-y-1"><label className="text-xs text-zinc-500">Role</label><select className="w-full rounded border border-zinc-700 bg-zinc-900 px-2 py-1.5 text-sm text-zinc-200" value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}><option value="host">Host</option><option value="manager">Manager</option><option value="admin">Admin</option></select></div>
            <button onClick={addStaff} disabled={saving} className="bg-indigo-500 text-white px-4 py-1.5 rounded text-sm font-medium hover:bg-indigo-400 disabled:opacity-50">{saving ? "..." : "Add"}</button>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-zinc-800 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-900/50">
              <th className="text-left px-4 py-2.5 text-xs font-medium text-zinc-500 uppercase">Name</th>
              <th className="text-left px-4 py-2.5 text-xs font-medium text-zinc-500 uppercase">Email</th>
              <th className="text-left px-4 py-2.5 text-xs font-medium text-zinc-500 uppercase">Role</th>
              <th className="text-center px-4 py-2.5 text-xs font-medium text-zinc-500 uppercase">Status</th>
            </tr>
          </thead>
          <tbody>
            {tenant.staff?.filter((s: any) => !s.isSuperAdmin).map((s: any) => (
              <tr key={s.id} className="border-b border-zinc-800/50">
                <td className="px-4 py-3 text-sm text-zinc-200">{s.name}</td>
                <td className="px-4 py-3 text-sm text-zinc-400">{s.email}</td>
                <td className="px-4 py-3"><span className="text-xs px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-300">{s.role}</span></td>
                <td className="px-4 py-3 text-center"><span className={`text-xs px-2 py-0.5 rounded-full ${s.active ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"}`}>{s.active ? "Active" : "Disabled"}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function BookingsTab({ tenant }: any) {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-white">{tenant.bookings?.length || 0} bookings</h3>
      <div className="rounded-xl border border-zinc-800 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-900/50">
              <th className="text-left px-4 py-2.5 text-xs font-medium text-zinc-500 uppercase">Customer</th>
              <th className="text-left px-4 py-2.5 text-xs font-medium text-zinc-500 uppercase">Date</th>
              <th className="text-left px-4 py-2.5 text-xs font-medium text-zinc-500 uppercase">Time</th>
              <th className="text-center px-4 py-2.5 text-xs font-medium text-zinc-500 uppercase">Party</th>
              <th className="text-center px-4 py-2.5 text-xs font-medium text-zinc-500 uppercase">Status</th>
            </tr>
          </thead>
          <tbody>
            {tenant.bookings?.map((b: any) => (
              <tr key={b.id} className="border-b border-zinc-800/50">
                <td className="px-4 py-3 text-sm text-zinc-200">{b.customerName}</td>
                <td className="px-4 py-3 text-sm text-zinc-400">{new Date(b.date).toLocaleDateString()}</td>
                <td className="px-4 py-3 text-sm text-zinc-400">{b.timeSlot}</td>
                <td className="px-4 py-3 text-center text-sm text-zinc-400">{b.partySize}</td>
                <td className="px-4 py-3 text-center"><span className={`text-xs px-2 py-0.5 rounded-full ${b.status === "confirmed" ? "bg-emerald-500/10 text-emerald-400" : b.status === "cancelled" ? "bg-red-500/10 text-red-400" : "bg-zinc-800 text-zinc-300"}`}>{b.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function SettingsTab({ tenant, save, saving, inputCls, labelCls }: any) {
  const [form, setForm] = useState({
    currency: tenant.currency, serviceCharge: tenant.serviceCharge,
    timezone: tenant.timezone, isHotel: tenant.isHotel,
  })

  return (
    <div className="space-y-6 max-w-lg">
      <div className="space-y-1.5"><label className={labelCls}>Currency</label><select className={inputCls} value={form.currency} onChange={(e) => setForm((f) => ({ ...f, currency: e.target.value }))}><option value="GBP">GBP</option><option value="EUR">EUR</option><option value="USD">USD</option></select></div>
      <div className="space-y-1.5"><label className={labelCls}>Service Charge %</label><input className={inputCls} type="number" value={form.serviceCharge} onChange={(e) => setForm((f) => ({ ...f, serviceCharge: parseFloat(e.target.value) || 0 }))} /></div>
      <div className="space-y-1.5"><label className={labelCls}>Timezone</label><select className={inputCls} value={form.timezone} onChange={(e) => setForm((f) => ({ ...f, timezone: e.target.value }))}><option value="Europe/London">Europe/London</option><option value="Europe/Paris">Europe/Paris</option><option value="America/New_York">America/New_York</option></select></div>
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => setForm((f) => ({ ...f, isHotel: !f.isHotel }))}
          className={`relative h-6 w-11 rounded-full transition-colors ${form.isHotel ? "bg-indigo-500" : "bg-zinc-700"}`}>
          <span className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform ${form.isHotel ? "translate-x-5" : ""}`} />
        </button>
        <label className={labelCls}>Hotel Restaurant</label>
      </div>
      <button onClick={() => save(form)} disabled={saving}
        className="flex items-center gap-2 bg-indigo-500 text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-indigo-400 transition-colors disabled:opacity-50">
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save
      </button>
    </div>
  )
}

function DangerTab({ tenant, save }: any) {
  const router = useRouter()
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const deleteTenant = async () => {
    setDeleting(true)
    await fetch(`/api/admin/tenants/${tenant.id}`, { method: "DELETE" })
    router.push("/admin/tenants")
  }

  return (
    <div className="space-y-6 max-w-lg">
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-white">Disable Tenant</h3>
            <p className="text-xs text-zinc-500 mt-1">Takes their site offline. Reversible.</p>
          </div>
          <button onClick={() => save({ active: !tenant.active })}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium ${
              tenant.active ? "bg-amber-500/10 text-amber-400 hover:bg-amber-500/20" : "bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20"
            }`}>
            <Power className="h-4 w-4" /> {tenant.active ? "Disable" : "Enable"}
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-6">
        <h3 className="text-sm font-semibold text-red-400">Delete Tenant</h3>
        <p className="text-xs text-zinc-500 mt-1 mb-4">Permanently removes all data. This cannot be undone.</p>
        {!confirming ? (
          <button onClick={() => setConfirming(true)}
            className="flex items-center gap-2 bg-red-500/10 text-red-400 px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-500/20">
            <Trash2 className="h-4 w-4" /> Delete {tenant.name}
          </button>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-red-300">Are you sure? This will delete all venues, tables, menu items, staff, and bookings.</p>
            <div className="flex gap-3">
              <button onClick={deleteTenant} disabled={deleting}
                className="flex items-center gap-2 bg-red-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-400 disabled:opacity-50">
                {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />} Confirm Delete
              </button>
              <button onClick={() => setConfirming(false)}
                className="border border-zinc-700 text-zinc-300 px-4 py-2 rounded-lg text-sm font-medium hover:border-zinc-500">
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
