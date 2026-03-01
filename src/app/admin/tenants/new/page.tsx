"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft, Loader2, Check } from "lucide-react"
import Link from "next/link"

export default function NewTenantPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState("")

  const [form, setForm] = useState({
    name: "", slug: "", logo: "", primaryColor: "#f59e0b", secondaryColor: "#18181b",
    phone: "", email: "", website: "", address: "", city: "", postcode: "",
    description: "", currency: "GBP", serviceCharge: 10, timezone: "Europe/London",
    isHotel: false, adminName: "", adminEmail: "",
  })

  const updateSlug = (name: string) => {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")
    setForm((f) => ({ ...f, name, slug }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    try {
      const res = await fetch("/api/admin/tenants", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error); setLoading(false); return }
      setResult(data)
    } catch {
      setError("Failed to create tenant")
    }
    setLoading(false)
  }

  if (result) {
    return (
      <div className="max-w-lg mx-auto mt-12">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-8 text-center">
          <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-emerald-500/10 flex items-center justify-center">
            <Check className="h-6 w-6 text-emerald-400" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">Restaurant Created</h2>
          <p className="text-sm text-zinc-400 mb-6">{result.tenant.name} is ready to go</p>
          <div className="rounded-lg bg-zinc-800/50 p-4 text-left mb-6 space-y-2">
            <p className="text-xs text-zinc-500 uppercase tracking-wider font-semibold">Admin Credentials</p>
            <p className="text-sm text-zinc-200">Email: <span className="font-mono text-indigo-400">{result.credentials.email}</span></p>
            <p className="text-sm text-zinc-200">Password: <span className="font-mono text-indigo-400">{result.credentials.password}</span></p>
            <p className="text-sm text-zinc-200">Login URL: <span className="font-mono text-indigo-400">/{result.tenant.slug}/login</span></p>
            <p className="text-sm text-zinc-200">Booking URL: <span className="font-mono text-indigo-400">/book/{result.tenant.slug}</span></p>
          </div>
          <div className="flex gap-3">
            <Link href={`/admin/tenants/${result.tenant.id}`}
              className="flex-1 bg-indigo-500 text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-indigo-400 transition-colors text-center">
              Manage Tenant
            </Link>
            <Link href="/admin/tenants"
              className="flex-1 border border-zinc-700 text-zinc-300 py-2.5 rounded-lg text-sm font-semibold hover:border-zinc-500 transition-colors text-center">
              Back to List
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const inputCls = "w-full rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-2.5 text-sm text-zinc-200 placeholder:text-zinc-600 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
  const labelCls = "text-sm font-medium text-zinc-300"

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <Link href="/admin/tenants" className="flex items-center gap-2 text-sm text-zinc-400 hover:text-zinc-200 mb-4">
          <ArrowLeft className="h-4 w-4" /> Back to Tenants
        </Link>
        <h1 className="text-2xl font-bold text-white">New Restaurant</h1>
        <p className="text-sm text-zinc-500 mt-1">Set up a new restaurant tenant</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {error && <p className="rounded-lg bg-red-500/10 px-4 py-2 text-sm text-red-400">{error}</p>}

        <section className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 space-y-4">
          <h2 className="text-lg font-semibold text-white">Business Details</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className={labelCls}>Business Name *</label>
              <input className={inputCls} value={form.name} onChange={(e) => updateSlug(e.target.value)} required placeholder="The Italian Kitchen" />
            </div>
            <div className="space-y-1.5">
              <label className={labelCls}>Slug *</label>
              <input className={inputCls} value={form.slug} onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))} required placeholder="the-italian-kitchen" />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className={labelCls}>Description</label>
            <input className={inputCls} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder="Modern Italian dining" />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className={labelCls}>Phone</label>
              <input className={inputCls} value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} placeholder="+44 123 456 7890" />
            </div>
            <div className="space-y-1.5">
              <label className={labelCls}>Email</label>
              <input className={inputCls} type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} placeholder="hello@restaurant.com" />
            </div>
            <div className="space-y-1.5">
              <label className={labelCls}>Website</label>
              <input className={inputCls} value={form.website} onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))} placeholder="https://restaurant.com" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1.5 col-span-1">
              <label className={labelCls}>Address</label>
              <input className={inputCls} value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <label className={labelCls}>City</label>
              <input className={inputCls} value={form.city} onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <label className={labelCls}>Postcode</label>
              <input className={inputCls} value={form.postcode} onChange={(e) => setForm((f) => ({ ...f, postcode: e.target.value }))} />
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 space-y-4">
          <h2 className="text-lg font-semibold text-white">Branding</h2>
          <div className="space-y-1.5">
            <label className={labelCls}>Logo URL</label>
            <input className={inputCls} value={form.logo} onChange={(e) => setForm((f) => ({ ...f, logo: e.target.value }))} placeholder="https://..." />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className={labelCls}>Primary Color</label>
              <div className="flex gap-2 items-center">
                <input type="color" value={form.primaryColor} onChange={(e) => setForm((f) => ({ ...f, primaryColor: e.target.value }))}
                  className="h-10 w-10 rounded border border-zinc-800 bg-transparent cursor-pointer" />
                <input className={inputCls} value={form.primaryColor} onChange={(e) => setForm((f) => ({ ...f, primaryColor: e.target.value }))} />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className={labelCls}>Secondary Color</label>
              <div className="flex gap-2 items-center">
                <input type="color" value={form.secondaryColor} onChange={(e) => setForm((f) => ({ ...f, secondaryColor: e.target.value }))}
                  className="h-10 w-10 rounded border border-zinc-800 bg-transparent cursor-pointer" />
                <input className={inputCls} value={form.secondaryColor} onChange={(e) => setForm((f) => ({ ...f, secondaryColor: e.target.value }))} />
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 space-y-4">
          <h2 className="text-lg font-semibold text-white">Settings</h2>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className={labelCls}>Currency</label>
              <select className={inputCls} value={form.currency} onChange={(e) => setForm((f) => ({ ...f, currency: e.target.value }))}>
                <option value="GBP">GBP (£)</option>
                <option value="EUR">EUR (€)</option>
                <option value="USD">USD ($)</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className={labelCls}>Service Charge %</label>
              <input className={inputCls} type="number" value={form.serviceCharge}
                onChange={(e) => setForm((f) => ({ ...f, serviceCharge: parseFloat(e.target.value) || 0 }))} />
            </div>
            <div className="space-y-1.5">
              <label className={labelCls}>Timezone</label>
              <select className={inputCls} value={form.timezone} onChange={(e) => setForm((f) => ({ ...f, timezone: e.target.value }))}>
                <option value="Europe/London">Europe/London</option>
                <option value="Europe/Paris">Europe/Paris</option>
                <option value="America/New_York">America/New_York</option>
                <option value="America/Los_Angeles">America/Los_Angeles</option>
              </select>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setForm((f) => ({ ...f, isHotel: !f.isHotel }))}
              className={`relative h-6 w-11 rounded-full transition-colors ${form.isHotel ? "bg-indigo-500" : "bg-zinc-700"}`}>
              <span className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform ${form.isHotel ? "translate-x-5" : ""}`} />
            </button>
            <label className={labelCls}>Hotel Restaurant</label>
          </div>
        </section>

        <section className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 space-y-4">
          <h2 className="text-lg font-semibold text-white">Admin Account</h2>
          <p className="text-xs text-zinc-500">Credentials for the restaurant&apos;s admin user. Leave email blank to auto-generate.</p>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className={labelCls}>Admin Name</label>
              <input className={inputCls} value={form.adminName} onChange={(e) => setForm((f) => ({ ...f, adminName: e.target.value }))} placeholder="Restaurant Admin" />
            </div>
            <div className="space-y-1.5">
              <label className={labelCls}>Admin Email</label>
              <input className={inputCls} type="email" value={form.adminEmail} onChange={(e) => setForm((f) => ({ ...f, adminEmail: e.target.value }))} placeholder="admin@restaurant.com" />
            </div>
          </div>
        </section>

        <div className="flex gap-3">
          <button type="submit" disabled={loading}
            className="flex items-center gap-2 bg-indigo-500 text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-indigo-400 transition-colors disabled:opacity-50">
            {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Creating...</> : "Create Restaurant"}
          </button>
          <Link href="/admin/tenants"
            className="border border-zinc-700 text-zinc-300 px-6 py-2.5 rounded-lg text-sm font-semibold hover:border-zinc-500 transition-colors">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  )
}
