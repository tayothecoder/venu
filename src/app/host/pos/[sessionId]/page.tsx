"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter, useParams } from "next/navigation"
import { CheckCircle2 } from "lucide-react"

interface MenuItem {
  id: string; name: string; category: string; price: number; routeTo: string
}
interface OrderItemData {
  id: string; menuItemId: string; menuItem: MenuItem; quantity: number; price: number
  seatNumber: number | null; sentToKitchen: boolean; courseLine: number; notes: string | null
}
interface OrderData {
  id: string; status: string; subtotal: number; total: number; items: OrderItemData[]
  session: { table: { number: number }; guest: { firstName: string; lastName: string; roomNumber: string } | null; staff: { name: string }; partySize: number }
}

const CATEGORIES = [
  { key: "qh_menu", label: "QH Menu" },
  { key: "hot_beverages", label: "Hot Bev" },
  { key: "soft_drinks", label: "Soft Drinks" },
  { key: "wine", label: "Wine" },
  { key: "beer", label: "Beer" },
  { key: "cocktails", label: "Cocktails" },
  { key: "spirits", label: "Spirits" },
  { key: "payment", label: "Payment" },
]

const FOOD_CATEGORIES = ["nibbles", "sandwiches", "salads", "mains", "desserts", "sides", "bar_snacks"]
const CATEGORY_LABELS: Record<string, string> = {
  nibbles: "NIBBLES / SMALL PLATES", sandwiches: "SANDWICHES", salads: "SALADS",
  mains: "MAINS", desserts: "DESSERTS", sides: "SIDES", bar_snacks: "BAR SNACKS",
}

function itemColor(category: string): string {
  if (["nibbles", "sandwiches", "salads", "mains", "sides", "bar_snacks"].includes(category)) return "bg-olive-700 hover:bg-olive-600 border-olive-600"
  if (category === "desserts") return "bg-rose-900/80 hover:bg-rose-800/80 border-rose-700"
  return "bg-indigo-900/80 hover:bg-indigo-800/80 border-indigo-700"
}

export default function POSPage() {
  const router = useRouter()
  const params = useParams()
  const sessionId = params.sessionId as string

  const [menu, setMenu] = useState<Record<string, MenuItem[]>>({})
  const [order, setOrder] = useState<OrderData | null>(null)
  const [activeCategory, setActiveCategory] = useState("qh_menu")
  const [selectedSeat, setSelectedSeat] = useState<number | null>(null)
  const [courseLine, setCourseLine] = useState(1)
  const [selectedItemIdx, setSelectedItemIdx] = useState<number | null>(null)
  const [showSent, setShowSent] = useState(false)
  const [now, setNow] = useState(new Date())

  const fetchOrder = useCallback(async () => {
    const res = await fetch(`/api/orders/${sessionId}`)
    const data = await res.json()
    if (data) setOrder(data)
    else {
      // Create order
      await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sessionId }) })
      const res2 = await fetch(`/api/orders/${sessionId}`)
      setOrder(await res2.json())
    }
  }, [sessionId])

  useEffect(() => {
    fetch("/api/menu").then(r => r.json()).then(setMenu)
    fetchOrder()
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [fetchOrder])

  const addItem = async (item: MenuItem) => {
    await fetch(`/api/orders/${sessionId}/items`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ menuItemId: item.id, seatNumber: selectedSeat, courseLine }),
    })
    fetchOrder()
  }

  const voidItem = async () => {
    if (selectedItemIdx === null || !order) return
    const item = order.items[selectedItemIdx]
    if (!item || item.sentToKitchen) return
    await fetch(`/api/orders/${sessionId}/items/${item.id}`, { method: "DELETE" })
    setSelectedItemIdx(null)
    fetchOrder()
  }

  const sendOrder = async () => {
    await fetch(`/api/orders/${sessionId}/send`, { method: "POST" })
    setShowSent(true)
    setTimeout(() => setShowSent(false), 2000)
    fetchOrder()
  }

  if (activeCategory === "payment") {
    router.push(`/host/pos/${sessionId}/payment`)
    return null
  }

  const displayItems: MenuItem[] = activeCategory === "qh_menu"
    ? FOOD_CATEGORIES.flatMap(cat => menu[cat] || [])
    : menu[activeCategory] || []

  const checkNum = order?.id ? order.id.slice(-8).toUpperCase() : "--------"
  const tblNum = order?.session?.table?.number ?? "?"
  const guestCount = order?.session?.partySize ?? 0
  const serverName = order?.session?.staff?.name ?? "Staff"
  const guestName = order?.session?.guest ? `${order.session.guest.firstName} ${order.session.guest.lastName}` : "Walk-In"

  return (
    <div className="h-screen flex flex-col bg-zinc-950 text-white overflow-hidden select-none">
      {/* Sent confirmation overlay */}
      {showSent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="flex flex-col items-center bg-zinc-900 rounded-2xl p-10 border border-emerald-500/30">
            <CheckCircle2 className="h-16 w-16 text-emerald-500 mb-3" />
            <p className="text-2xl font-bold text-emerald-400">Order Sent ✓</p>
          </div>
        </div>
      )}

      {/* Top bar - categories */}
      <div className="flex bg-zinc-900 border-b border-zinc-800">
        {CATEGORIES.map(cat => (
          <button
            key={cat.key}
            onClick={() => setActiveCategory(cat.key)}
            className={`px-4 py-3 text-xs font-bold uppercase tracking-wide border-r border-zinc-800 transition-colors whitespace-nowrap ${
              activeCategory === cat.key ? "bg-amber-600 text-white" : "text-zinc-400 hover:bg-zinc-800 hover:text-white"
            } ${cat.key === "payment" ? "bg-blue-800 text-white hover:bg-blue-700" : ""}`}
          >
            {cat.label}
          </button>
        ))}
        <div className="flex-1" />
      </div>

      {/* Main content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left panel - order info */}
        <div className="w-72 flex flex-col border-r border-zinc-800 bg-zinc-900/50">
          {/* Table info */}
          <div className="p-3 border-b border-zinc-800 space-y-1">
            <div className="flex justify-between">
              <span className="text-amber-500 font-bold text-lg">TBL {tblNum}/1</span>
              <span className="text-zinc-500 text-xs">Chk #{checkNum}</span>
            </div>
            <div className="text-xs text-zinc-400">
              <span>{guestName}</span> · <span>{guestCount} Guests</span>
            </div>
            <div className="text-xs text-zinc-500">Server: {serverName}</div>
          </div>

          {/* Seat selector */}
          <div className="p-2 border-b border-zinc-800">
            <p className="text-[10px] text-zinc-500 uppercase mb-1 px-1">Seat</p>
            <div className="grid grid-cols-5 gap-1">
              {[1,2,3,4,5,6,7,8,9,0].map(n => (
                <button
                  key={n}
                  onClick={() => setSelectedSeat(selectedSeat === n ? null : n)}
                  className={`h-8 rounded text-xs font-bold transition-colors ${
                    selectedSeat === n ? "bg-amber-500 text-black" : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          {/* Order items */}
          <div className="flex-1 overflow-y-auto p-2">
            {order?.items.map((item, idx) => (
              <button
                key={item.id}
                onClick={() => setSelectedItemIdx(selectedItemIdx === idx ? null : idx)}
                className={`w-full text-left px-2 py-1.5 text-xs rounded mb-0.5 flex justify-between items-center ${
                  selectedItemIdx === idx ? "bg-amber-500/20 border border-amber-500/40" : "hover:bg-zinc-800/50"
                } ${item.sentToKitchen ? "text-zinc-500" : "text-zinc-200"}`}
              >
                <span className="flex items-center gap-1.5">
                  {item.sentToKitchen && <span className="text-emerald-500 text-[10px]">✓</span>}
                  <span className="text-zinc-500">{item.quantity}×</span>
                  {item.menuItem.name}
                  {item.seatNumber && <span className="text-zinc-600 text-[10px]">S{item.seatNumber}</span>}
                  {item.courseLine > 1 && <span className="text-zinc-600 text-[10px]">C{item.courseLine}</span>}
                </span>
                <span className="text-zinc-400">£{(item.price * item.quantity).toFixed(2)}</span>
              </button>
            ))}
            {(!order?.items || order.items.length === 0) && (
              <p className="text-zinc-600 text-xs text-center py-4">No items yet</p>
            )}
          </div>

          {/* Totals */}
          <div className="border-t border-zinc-800 p-3 space-y-1">
            <div className="flex justify-between text-sm">
              <span className="text-zinc-400">Subtotal</span>
              <span className="text-white font-medium">£{(order?.subtotal ?? 0).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-base font-bold">
              <span className="text-amber-500">TOTAL DUE</span>
              <span className="text-amber-500">£{(order?.total ?? 0).toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Center - menu items grid */}
        <div className="flex-1 overflow-y-auto p-3">
          {activeCategory === "qh_menu" ? (
            FOOD_CATEGORIES.map(cat => {
              const items = menu[cat] || []
              if (items.length === 0) return null
              return (
                <div key={cat} className="mb-4">
                  <h3 className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-2 px-1">
                    {CATEGORY_LABELS[cat]}
                  </h3>
                  <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-1.5">
                    {items.map(item => (
                      <button
                        key={item.id}
                        onClick={() => addItem(item)}
                        className={`p-2 rounded-lg border text-left transition-all active:scale-95 ${
                          cat === "desserts"
                            ? "bg-rose-900/60 hover:bg-rose-800/70 border-rose-800/50"
                            : "bg-[#4a5528]/70 hover:bg-[#5a6832]/80 border-[#5a6832]/50"
                        }`}
                      >
                        <p className="text-xs font-medium text-white leading-tight">{item.name}</p>
                        <p className="text-[10px] text-zinc-400 mt-0.5">£{item.price.toFixed(2)}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )
            })
          ) : (
            <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-1.5">
              {displayItems.map(item => (
                <button
                  key={item.id}
                  onClick={() => addItem(item)}
                  className="p-2 rounded-lg border bg-indigo-900/50 hover:bg-indigo-800/60 border-indigo-800/40 text-left transition-all active:scale-95"
                >
                  <p className="text-xs font-medium text-white leading-tight">{item.name}</p>
                  <p className="text-[10px] text-zinc-400 mt-0.5">£{item.price.toFixed(2)}</p>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right sidebar */}
        <div className="w-28 border-l border-zinc-800 bg-zinc-900/30 p-2 space-y-2">
          <button className="w-full py-3 rounded-lg bg-amber-600 text-[10px] font-bold uppercase text-white">QH Menu</button>
          <button className="w-full py-3 rounded-lg bg-zinc-800 text-[10px] font-bold uppercase text-zinc-400 hover:bg-zinc-700">QH Kids Menu</button>
        </div>
      </div>

      {/* Bottom action bar */}
      <div className="flex bg-zinc-900 border-t border-zinc-800">
        <button className="px-3 py-2.5 text-[10px] font-bold uppercase text-red-400 bg-red-500/10 border-r border-zinc-800 hover:bg-red-500/20">
          Trans Cancel
        </button>
        <button onClick={voidItem} className="px-3 py-2.5 text-[10px] font-bold uppercase text-red-400 bg-red-500/10 border-r border-zinc-800 hover:bg-red-500/20">
          Void
        </button>
        <button className="px-3 py-2.5 text-[10px] font-bold uppercase text-zinc-400 border-r border-zinc-800 hover:bg-zinc-800">Print Last</button>
        <button className="px-3 py-2.5 text-[10px] font-bold uppercase text-zinc-400 border-r border-zinc-800 hover:bg-zinc-800">Reprint</button>
        <button className="px-3 py-2.5 text-[10px] font-bold uppercase text-blue-400 bg-blue-500/10 border-r border-zinc-800 hover:bg-blue-500/20">Name Check</button>
        <button
          onClick={() => setCourseLine(courseLine >= 3 ? 1 : courseLine + 1)}
          className="px-3 py-2.5 text-[10px] font-bold uppercase text-zinc-300 border-r border-zinc-800 hover:bg-zinc-800"
        >
          Course {courseLine}
        </button>
        <button className="px-3 py-2.5 text-[10px] font-bold uppercase text-zinc-400 border-r border-zinc-800 hover:bg-zinc-800">AWAYS</button>
        <button className="px-3 py-2.5 text-[10px] font-bold uppercase text-zinc-400 border-r border-zinc-800 hover:bg-zinc-800">Touch Reorder</button>
        <button className="px-3 py-2.5 text-[10px] font-bold uppercase text-zinc-400 border-r border-zinc-800 hover:bg-zinc-800">Touch Split</button>
        <button
          onClick={sendOrder}
          className="px-4 py-2.5 text-[10px] font-bold uppercase text-emerald-400 bg-emerald-500/10 border-r border-zinc-800 hover:bg-emerald-500/20"
        >
          Send Order
        </button>
        <button className="px-3 py-2.5 text-[10px] font-bold uppercase text-zinc-400 hover:bg-zinc-800">Print Check</button>
        <div className="flex-1" />
        <button
          onClick={() => router.push("/host/checks")}
          className="px-3 py-2.5 text-[10px] font-bold uppercase text-zinc-400 border-l border-zinc-800 hover:bg-zinc-800"
        >
          Open Checks
        </button>
        <button
          onClick={() => router.push("/host")}
          className="px-3 py-2.5 text-[10px] font-bold uppercase text-zinc-400 border-l border-zinc-800 hover:bg-zinc-800"
        >
          Floor
        </button>
      </div>

      {/* Status bar */}
      <div className="flex items-center justify-between bg-zinc-950 border-t border-zinc-800 px-4 py-1.5 text-[10px] text-zinc-500">
        <span>{serverName}</span>
        <span>{now.toLocaleDateString("en-GB")} {now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}</span>
        <span>Quarter House</span>
        <span>Dinner</span>
      </div>
    </div>
  )
}
