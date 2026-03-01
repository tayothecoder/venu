"use client"

import { useState, useEffect } from "react"

interface ClosedOrder {
  id: string; subtotal: number; serviceCharge: number; total: number; paymentMethod: string; closedAt: string
  items: { id: string; menuItem: { name: string } }[]
  session: { table: { number: number }; guest: { firstName: string; lastName: string; roomNumber: string } | null; staff: { name: string } }
}
interface Summary { totalRevenue: number; totalServiceCharge: number; byPaymentMethod: { room_charge: number; card: number; cash: number }; count: number }

export default function CheckRecordsPage() {
  const [orders, setOrders] = useState<ClosedOrder[]>([])
  const [summary, setSummary] = useState<Summary | null>(null)
  const [dateFilter, setDateFilter] = useState(new Date().toISOString().slice(0, 10))
  const [methodFilter, setMethodFilter] = useState("")

  useEffect(() => {
    const params = new URLSearchParams()
    if (dateFilter) params.set("date", dateFilter)
    if (methodFilter) params.set("paymentMethod", methodFilter)
    fetch(`/api/dashboard/checks?${params}`).then(r => r.json()).then(data => {
      setOrders(data.orders || [])
      setSummary(data.summary || null)
    })
  }, [dateFilter, methodFilter])

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-6">Check Records</h1>

      {/* Filters */}
      <div className="flex gap-4 mb-6">
        <input type="date" value={dateFilter} onChange={e => setDateFilter(e.target.value)}
          className="rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2 text-sm text-zinc-200" />
        <select value={methodFilter} onChange={e => setMethodFilter(e.target.value)}
          className="rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2 text-sm text-zinc-200">
          <option value="">All Methods</option>
          <option value="room_charge">Room Charge</option>
          <option value="card">Card</option>
          <option value="cash">Cash</option>
        </select>
      </div>

      {/* Summary */}
      {summary && (
        <div className="grid grid-cols-4 gap-4 mb-6">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
            <p className="text-xs text-zinc-500">Total Revenue</p>
            <p className="text-2xl font-bold text-amber-500">£{summary.totalRevenue.toFixed(2)}</p>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
            <p className="text-xs text-zinc-500">Room Charges</p>
            <p className="text-xl font-bold text-white">£{summary.byPaymentMethod.room_charge.toFixed(2)}</p>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
            <p className="text-xs text-zinc-500">Card</p>
            <p className="text-xl font-bold text-white">£{summary.byPaymentMethod.card.toFixed(2)}</p>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
            <p className="text-xs text-zinc-500">Cash</p>
            <p className="text-xl font-bold text-white">£{summary.byPaymentMethod.cash.toFixed(2)}</p>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-800 text-left text-xs text-zinc-500 uppercase">
              <th className="px-4 py-3">Check #</th>
              <th className="px-4 py-3">Table</th>
              <th className="px-4 py-3">Server</th>
              <th className="px-4 py-3">Guest</th>
              <th className="px-4 py-3">Items</th>
              <th className="px-4 py-3 text-right">Subtotal</th>
              <th className="px-4 py-3 text-right">SC</th>
              <th className="px-4 py-3 text-right">Total</th>
              <th className="px-4 py-3">Payment</th>
              <th className="px-4 py-3">Closed</th>
            </tr>
          </thead>
          <tbody>
            {orders.map(o => (
              <tr key={o.id} className="border-b border-zinc-800/50 hover:bg-zinc-800/30">
                <td className="px-4 py-3 font-mono text-amber-500">{o.id.slice(-8).toUpperCase()}</td>
                <td className="px-4 py-3 text-white">{o.session.table.number}</td>
                <td className="px-4 py-3 text-zinc-300">{o.session.staff.name}</td>
                <td className="px-4 py-3 text-zinc-300">
                  {o.session.guest ? `${o.session.guest.firstName} ${o.session.guest.lastName} (${o.session.guest.roomNumber})` : "Walk-In"}
                </td>
                <td className="px-4 py-3 text-zinc-400">{o.items.length}</td>
                <td className="px-4 py-3 text-right text-zinc-300">£{o.subtotal.toFixed(2)}</td>
                <td className="px-4 py-3 text-right text-zinc-400">£{o.serviceCharge.toFixed(2)}</td>
                <td className="px-4 py-3 text-right text-white font-medium">£{o.total.toFixed(2)}</td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${
                    o.paymentMethod === "room_charge" ? "bg-amber-500/15 text-amber-500" :
                    o.paymentMethod === "card" ? "bg-blue-500/15 text-blue-500" : "bg-emerald-500/15 text-emerald-500"
                  }`}>{o.paymentMethod?.replace("_", " ")}</span>
                </td>
                <td className="px-4 py-3 text-zinc-500 text-xs">{o.closedAt ? new Date(o.closedAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) : ""}</td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr><td colSpan={10} className="px-4 py-12 text-center text-zinc-500">No closed checks found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
