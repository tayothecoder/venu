"use client"

import { useState, useEffect } from "react"
import { Loader2, Save, ExternalLink } from "lucide-react"

export default function BrandingPage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState("")
  const [form, setForm] = useState({
    name: "", phone: "", email: "", website: "", address: "", city: "", postcode: "",
    description: "", primaryColor: "#f59e0b", secondaryColor: "#18181b", serviceCharge: 10,
    slug: "",
  })

  useEffect(() => {
    fetch("/api/tenant/current")
      .then((r) => r.ok ? r.json() : null)
      .then((d) => { if (d) setForm((f) => ({ ...f, ...d })) })
      .finally(() => setLoading(false))
  }, [])

  const save = async () => {
    setSaving(true)
    setMsg("")
    const { slug, ...data } = form
    const res = await fetch("/api/tenant/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })
    setMsg(res.ok ? "Saved" : "Error saving")
    setSaving(false)
  }

  const inputCls = "w-full bg-zinc-800/50 border border-zinc-700 rounded-lg px-4 py-2.5 text-white text-sm focus:border-amber-500/50 focus:outline-none"
  const labelCls = "text-zinc-400 text-xs font-medium mb-1 block"

  if (loading) return <div className="py-12 text-center"><Loader2 className="h-6 w-6 animate-spin text-zinc-500 mx-auto" /></div>

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Branding & Settings</h1>
        {form.slug && (
          <a href={`/book/${form.slug}`} target="_blank" className="flex items-center gap-1 text-amber-500 text-sm hover:text-amber-400">
            Booking page <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>

      {msg && <p className={`text-sm rounded-lg px-4 py-2 mb-4 ${msg === "Saved" ? "bg-green-500/10 text-green-400" : "bg-red-500/10 text-red-400"}`}>{msg}</p>}

      <div className="space-y-4">
        <div>
          <label className={labelCls}>Business Name</label>
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Phone</label>
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Email</label>
            <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputCls} />
          </div>
        </div>
        <div>
          <label className={labelCls}>Website</label>
          <input value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Address</label>
          <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className={inputCls} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>City</label>
            <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Postcode</label>
            <input value={form.postcode} onChange={(e) => setForm({ ...form, postcode: e.target.value })} className={inputCls} />
          </div>
        </div>
        <div>
          <label className={labelCls}>Description</label>
          <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className={inputCls + " resize-none"} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Primary Color</label>
            <div className="flex items-center gap-2">
              <input type="color" value={form.primaryColor} onChange={(e) => setForm({ ...form, primaryColor: e.target.value })} className="h-10 w-10 rounded cursor-pointer bg-transparent border-0" />
              <input value={form.primaryColor} onChange={(e) => setForm({ ...form, primaryColor: e.target.value })} className={inputCls} />
            </div>
          </div>
          <div>
            <label className={labelCls}>Secondary Color</label>
            <div className="flex items-center gap-2">
              <input type="color" value={form.secondaryColor} onChange={(e) => setForm({ ...form, secondaryColor: e.target.value })} className="h-10 w-10 rounded cursor-pointer bg-transparent border-0" />
              <input value={form.secondaryColor} onChange={(e) => setForm({ ...form, secondaryColor: e.target.value })} className={inputCls} />
            </div>
          </div>
        </div>
        <div>
          <label className={labelCls}>Service Charge %</label>
          <input type="number" value={form.serviceCharge} onChange={(e) => setForm({ ...form, serviceCharge: Number(e.target.value) })} className={inputCls} min={0} max={30} />
        </div>
        <button onClick={save} disabled={saving} className="bg-amber-500 text-zinc-950 px-6 py-2.5 rounded-lg font-semibold text-sm hover:bg-amber-400 disabled:opacity-50 flex items-center gap-2">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save Changes
        </button>
      </div>
    </div>
  )
}
