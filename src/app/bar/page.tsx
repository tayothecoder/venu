"use client"

import { useState, useEffect } from "react"

interface BarOrder {
  table: number; orderId: string; createdAt: string
  items: { id: string; menuItem: { name: string }; quantity: number; seatNumber: number | null; courseLine: number; isReady: boolean }[]
}

export default function BarPage() {
  const [orders, setOrders] = useState<BarOrder[]>([])

  const load = () => fetch("/api/bar").then(r => r.json()).then(setOrders)
  useEffect(() => { load(); const t = setInterval(load, 5000); return () => clearInterval(t) }, [])

  const markReady = async (itemId: string) => {
    await fetch(`/api/orders/items/${itemId}/ready`, { method: "POST" })
    load()
  }

  const elapsed = (t: string) => {
    const m = Math.floor((Date.now() - new Date(t).getTime()) / 60000)
    return m < 60 ? `${m}m` : `${Math.floor(m/60)}h${m%60}m`
  }

  return (
    <div className="min-h-screen bg-zinc-950 p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Bar Display</h1>
          <p className="text-zinc-500 text-sm">{orders.length} active orders · Auto-refreshes</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {orders.map(order => (
          <div key={order.orderId} className="rounded-xl border border-indigo-800/30 bg-indigo-950/30 overflow-hidden">
            <div className="flex items-center justify-between bg-indigo-900/30 px-4 py-3">
              <span className="text-lg font-bold text-amber-500">TBL {order.table}</span>
              <span className="text-xs text-zinc-500">{elapsed(order.createdAt)} ago</span>
            </div>
            <div className="p-3 space-y-1.5">
              {order.items.map(item => (
                <div key={item.id} className="flex items-center justify-between">
                  <span className="text-sm text-white">{item.quantity}× {item.menuItem.name}</span>
                  <button
                    onClick={() => markReady(item.id)}
                    className="ml-2 px-3 py-1 text-xs font-bold rounded bg-emerald-600 hover:bg-emerald-500 text-white"
                  >
                    READY
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}
        {orders.length === 0 && (
          <p className="col-span-full text-center text-zinc-600 py-20 text-lg">No pending bar orders</p>
        )}
      </div>
    </div>
  )
}
