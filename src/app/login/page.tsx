"use client"

import { useState } from "react"
import { signIn, getSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { UtensilsCrossed, Loader2 } from "lucide-react"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    try {
      const res = await signIn("credentials", { email, password, redirect: false })
      if (res?.error) {
        setError("Invalid email or password")
        setLoading(false)
        return
      }
      const session = await getSession()
      const user = session?.user as any
      if (user?.isSuperAdmin) {
        router.push("/admin")
      } else if (user?.role === "host") {
        router.push("/host")
      } else {
        router.push("/dashboard")
      }
    } catch {
      setError("Something went wrong")
      setLoading(false)
    }
  }

  const fillDemo = (demoEmail: string) => {
    setEmail(demoEmail)
    setPassword("password123")
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-950 p-4">
      <Card className="w-full max-w-md border-zinc-800 bg-zinc-900/50">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500">
            <UtensilsCrossed className="h-7 w-7 text-zinc-950" />
          </div>
          <CardTitle className="text-2xl text-white">Welcome to Venu</CardTitle>
          <CardDescription className="text-zinc-500">Quarter House · Hilton TECA Aberdeen</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <p className="rounded-lg bg-red-500/10 px-4 py-2 text-sm text-red-400">{error}</p>}
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-zinc-200 placeholder:text-zinc-600 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500" placeholder="host@hilton.com" required />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300">Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-zinc-200 placeholder:text-zinc-600 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500" placeholder="••••••••" required />
            </div>
            <Button type="submit" className="w-full bg-amber-500 text-zinc-950 hover:bg-amber-400 h-12 text-base font-semibold" disabled={loading}>
              {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Signing in…</> : "Sign In"}
            </Button>
            <div className="rounded-lg bg-zinc-800/50 p-4 space-y-2">
              <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Quick Login</p>
              <div className="grid grid-cols-3 gap-2">
                <button type="button" onClick={() => fillDemo("host@hilton.com")} className="rounded-lg bg-zinc-700/50 px-3 py-2 text-xs text-zinc-300 hover:bg-zinc-700 transition-colors">
                  <span className="block font-medium">Host</span>
                </button>
                <button type="button" onClick={() => fillDemo("manager@hilton.com")} className="rounded-lg bg-zinc-700/50 px-3 py-2 text-xs text-zinc-300 hover:bg-zinc-700 transition-colors">
                  <span className="block font-medium">Manager</span>
                </button>
                <button type="button" onClick={() => fillDemo("admin@hilton.com")} className="rounded-lg bg-zinc-700/50 px-3 py-2 text-xs text-zinc-300 hover:bg-zinc-700 transition-colors">
                  <span className="block font-medium">Admin</span>
                </button>
              </div>
              <p className="text-[11px] text-zinc-600 text-center">Password: password123</p>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
