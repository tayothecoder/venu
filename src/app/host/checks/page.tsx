"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft } from "lucide-react"

interface OpenOrder {
  id: string; status: string; subtotal: number; total: number; createdAt: string
  session: { id: string; table: { number: number }; guest: { firstName: string; lastName: string } | null; staff: { name: string }; seatedAt: string }
}
interface OpenSession {
  id: string; table: { number: number }; guest: { firstName: string; lastName: string } | null; staff: { name: string }; seatedAt: string
}

export default function ChecksPage() {
  const router = useRouter()
  const [orders, setOrders] = useState<OpenOrder[]>([])
  const [sessions, setSessions] = useState<OpenSession[]>([])

  useEffect(() => {
    const load = () => {
      fetch("/api/orders/open").then(r => r.json()).then(data => {
        setOrders(data.orders || [])
        setSessions(data.sessionsWithoutOrders || [])
      })
    }
    load()
    const t = setInterval(load, 10000)
    return () => clearInterval(t)
  }, [])

  const allChecks = [
    ...orders.map(o => ({
      type: "order" as const,
      sessionId: o.session.id,
      table: o.session.table.number,
      checkNum: o.id.slice(-8).toUpperCase(),
      guest: o.session.guest ? `${o.session.guest.firstName} ${o.session.guest.lastName}` : "Walk-In",
      server: o.session.staff.name,
      time: o.createdAt,
      total: o.total,
    })),
    ...sessions.map(s => ({
      type: "session" as const,
      sessionId: s.id,
      table: s.table.number,
      checkNum: "NEW",
      guest: s.guest ? `${s.guest.firstName} ${s.guest.lastName}` : "Walk-In",
      server: s.staff.name,
      time: s.seatedAt,
      total: 0,
    })),
  ].sort((a, b) => a.table - b.table)

  const isLongRunning = (time: string) => Date.now() - new Date(time).getTime() > 3600000

  return (
    <div className="min-h-screen bg-zinc-950 p-6">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex items-center gap-3">
          <button onClick={() => router.push("/host")} className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/50 text-zinc-400 hover:text-white">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-2xl font-bold text-white">Open Checks</h1>
          <span className="ml-2 text-sm text-zinc-500">{allChecks.length} active</span>
        </div>

        <div className="flex gap-6">
          <div className="flex-1 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {allChecks.map(check => (
              <button
                key={check.sessionId}
                onClick={() => router.push(`/host/pos/${check.sessionId}`)}
                className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 text-left hover:border-amber-500/50 hover:bg-zinc-900 transition-all"
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className={`h-2.5 w-2.5 rounded-full ${isLongRunning(check.time) ? "bg-amber-500" : "bg-emerald-500"}`} />
                  <span className="text-lg font-bold text-white">TBL {check.table}</span>
                </div>
                <p className="text-xs text-zinc-500">Chk #{check.checkNum}</p>
                <p className="text-sm text-zinc-300 mt-1">{check.guest}</p>
                <p className="text-xs text-zinc-500">{check.server}</p>
                <div className="flex justify-between items-center mt-3">
                  <span className="text-xs text-zinc-600">
                    {new Date(check.time).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
                  </span>
                  <span className="text-amber-500 font-bold">£{check.total.toFixed(2)}</span>
                </div>
              </button>
            ))}
            {allChecks.length === 0 && (
              <p className="col-span-full text-center text-zinc-500 py-12">No open checks</p>
            )}
          </div>

          {/* Right side actions */}
          <div className="w-48 space-y-2">
            <button onClick={() => router.push("/host")} className="w-full py-3 rounded-lg bg-amber-600 text-sm font-bold text-white hover:bg-amber-500">BEGIN TABLE</button>
            <button className="w-full py-3 rounded-lg bg-zinc-800 text-sm font-bold text-zinc-400 hover:bg-zinc-700">ROOM INQUIRE</button>
            <button onClick={() => router.push("/dashboard/checks")} className="w-full py-3 rounded-lg bg-zinc-800 text-sm font-bold text-zinc-400 hover:bg-zinc-700">REPORTING & TIPS</button>
            <button onClick={() => router.push("/floor-plan")} className="w-full py-3 rounded-lg bg-zinc-800 text-sm font-bold text-zinc-400 hover:bg-zinc-700">TABLE LAYOUT VIEW</button>
          </div>
        </div>
      </div>
    </div>
  )
}
