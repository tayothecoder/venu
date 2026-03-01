"use client"

import { useState, useEffect } from "react"
import { signIn, getSession } from "next-auth/react"
import { useRouter, useParams } from "next/navigation"
import { Loader2, UtensilsCrossed } from "lucide-react"

function isLightColor(hex: string): boolean {
  const c = hex.replace('#', '')
  const r = parseInt(c.substring(0, 2), 16)
  const g = parseInt(c.substring(2, 4), 16)
  const b = parseInt(c.substring(4, 6), 16)
  const brightness = (r * 299 + g * 587 + b * 114) / 1000
  return brightness > 155
}

export default function TenantLoginPage() {
  const params = useParams()
  const slug = params.slug as string
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [branding, setBranding] = useState<any>(null)
  const [brandingLoading, setBrandingLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/tenant/branding/${slug}`)
      .then((r) => r.ok ? r.json() : null)
      .then(setBranding)
      .finally(() => setBrandingLoading(false))
  }, [slug])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    try {
      const res = await signIn("credentials", { email, password, redirect: false })
      if (res?.error) { setError("Invalid email or password"); setLoading(false); return }
      const session = await getSession()
      const role = (session?.user as any)?.role
      if (role === "host") {
        router.push(`/${slug}/host`)
      } else {
        router.push(`/${slug}/dashboard`)
      }
    } catch {
      setError("Something went wrong")
      setLoading(false)
    }
  }

  if (brandingLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950">
        <div className="h-8 w-8 border-2 border-zinc-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!branding) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950">
        <p className="text-zinc-400">Restaurant not found</p>
      </div>
    )
  }

  const primary = branding.primaryColor || "#f59e0b"
  const secondary = branding.secondaryColor || "#18181b"
  const bgIsLight = isLightColor(secondary)
  const textColor = bgIsLight ? "#18181b" : "#ffffff"
  const mutedText = bgIsLight ? "#71717a" : "#71717a"
  const labelColor = bgIsLight ? "#52525b" : "#d4d4d8"
  const cardBg = bgIsLight ? "rgba(255,255,255,0.8)" : "rgba(24,24,27,0.5)"
  const cardBorder = bgIsLight ? "rgba(0,0,0,0.1)" : "#27272a"
  const inputBg = bgIsLight ? "#ffffff" : "#09090b"
  const inputBorder = bgIsLight ? "rgba(0,0,0,0.15)" : "#27272a"
  const inputText = bgIsLight ? "#18181b" : "#e4e4e7"

  return (
    <div className="flex min-h-screen items-center justify-center p-4" style={{ backgroundColor: secondary }}>
      <div className="w-full max-w-md rounded-2xl p-8" style={{ backgroundColor: cardBg, border: `1px solid ${cardBorder}` }}>
        <div className="text-center mb-8">
          {branding.logo ? (
            <img src={branding.logo} alt={branding.name} className="h-14 mx-auto mb-4" />
          ) : (
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl" style={{ backgroundColor: primary }}>
              <UtensilsCrossed className="h-7 w-7 text-white" />
            </div>
          )}
          <h1 className="text-2xl font-bold" style={{ color: textColor }}>{branding.name}</h1>
          {branding.description && <p className="text-sm mt-1" style={{ color: mutedText }}>{branding.description}</p>}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <p className="rounded-lg bg-red-500/10 px-4 py-2 text-sm text-red-400">{error}</p>}
          <div className="space-y-2">
            <label className="text-sm font-medium" style={{ color: labelColor }}>Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg px-4 py-3 text-sm focus:outline-none"
              style={{ backgroundColor: inputBg, border: `1px solid ${email ? primary : inputBorder}`, color: inputText }}
              placeholder="your@email.com" required />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium" style={{ color: labelColor }}>Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg px-4 py-3 text-sm focus:outline-none"
              style={{ backgroundColor: inputBg, border: `1px solid ${password ? primary : inputBorder}`, color: inputText }}
              placeholder="••••••••" required />
          </div>
          <button type="submit" disabled={loading}
            className="w-full h-12 rounded-lg text-base font-semibold text-white transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
            style={{ backgroundColor: primary }}>
            {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Signing in…</> : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  )
}
