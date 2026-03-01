"use client"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { CheckCircle2, ArrowLeft, CreditCard, Banknote, Hotel } from "lucide-react"

interface OrderData {
  id: string; subtotal: number; total: number; status: string
  items: { id: string; menuItem: { name: string }; quantity: number; price: number; seatNumber: number | null }[]
  session: {
    id: string; chargeToRoom: boolean
    table: { number: number }
    guest: { firstName: string; lastName: string; roomNumber: string; chargingAllowed: boolean; chargeLimitPerNight: number | null } | null
    staff: { name: string }
  }
}

export default function PaymentPage() {
  const router = useRouter()
  const params = useParams()
  const sessionId = params.sessionId as string

  const [order, setOrder] = useState<OrderData | null>(null)
  const [serviceCharge, setServiceCharge] = useState(true)
  const [scPercent, setScPercent] = useState(10)
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null)
  const [closing, setClosing] = useState(false)
  const [closed, setClosed] = useState(false)

  useEffect(() => {
    fetch(`/api/orders/${sessionId}`).then(r => r.json()).then(setOrder)
  }, [sessionId])

  if (!order) return <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-zinc-500">Loading...</div>

  const subtotal = order.items.reduce((s, i) => s + i.price * i.quantity, 0)
  const sc = serviceCharge ? Math.round(subtotal * scPercent) / 100 : 0
  const total = subtotal + sc

  const guest = order.session.guest
  const canRoomCharge = guest && guest.chargingAllowed
  const overLimit = guest?.chargeLimitPerNight ? total > guest.chargeLimitPerNight : false

  const closeCheck = async () => {
    if (!selectedMethod) return
    setClosing(true)
    await fetch(`/api/orders/${sessionId}/close`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paymentMethod: selectedMethod, serviceChargePercent: serviceCharge ? scPercent : 0 }),
    })
    setClosed(true)
    setClosing(false)
  }

  if (closed) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/20">
            <CheckCircle2 className="h-10 w-10 text-emerald-500" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Check #{order.id.slice(-8).toUpperCase()} Closed</h2>
          <p className="text-zinc-400 mb-1">Total: £{total.toFixed(2)}</p>
          <p className="text-zinc-500 mb-6 capitalize">Payment: {selectedMethod?.replace("_", " ")}</p>
          <div className="flex gap-3 justify-center">
            <button onClick={() => router.push("/host")} className="px-6 py-3 bg-amber-500 text-black font-semibold rounded-xl hover:bg-amber-400">
              Return to Floor
            </button>
            <button onClick={() => router.push("/host/checks")} className="px-6 py-3 bg-zinc-800 text-zinc-300 rounded-xl hover:bg-zinc-700">
              Open Checks
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-zinc-950 p-6">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex items-center gap-3">
          <button onClick={() => router.push(`/host/pos/${sessionId}`)} className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/50 text-zinc-400 hover:text-white">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-white">Payment - Table {order.session.table.number}</h1>
            <p className="text-sm text-zinc-500">Check #{order.id.slice(-8).toUpperCase()}</p>
          </div>
        </div>

        {/* Order summary */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 mb-6">
          <div className="p-4 border-b border-zinc-800">
            <h3 className="text-sm font-semibold text-zinc-400 uppercase">Order Summary</h3>
          </div>
          <div className="p-4 space-y-1.5 max-h-64 overflow-y-auto">
            {order.items.map(item => (
              <div key={item.id} className="flex justify-between text-sm">
                <span className="text-zinc-300">{item.quantity}× {item.menuItem.name}</span>
                <span className="text-zinc-400">£{(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-zinc-800 p-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-zinc-400">Subtotal</span>
              <span className="text-white">£{subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <label className="flex items-center gap-2 text-zinc-400">
                <input type="checkbox" checked={serviceCharge} onChange={e => setServiceCharge(e.target.checked)} className="accent-amber-500" />
                Service Charge ({scPercent}%)
              </label>
              <span className="text-white">£{sc.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold pt-2 border-t border-zinc-800">
              <span className="text-amber-500">TOTAL</span>
              <span className="text-amber-500">£{total.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Payment methods */}
        <div className="space-y-3 mb-6">
          <h3 className="text-sm font-semibold text-zinc-400 uppercase">Payment Method</h3>
          <div className="grid grid-cols-3 gap-3">
            {canRoomCharge && (
              <button
                onClick={() => setSelectedMethod("room_charge")}
                className={`p-4 rounded-xl border text-center transition-all ${
                  selectedMethod === "room_charge" ? "border-amber-500 bg-amber-500/10" : "border-zinc-800 bg-zinc-900/50 hover:border-zinc-700"
                }`}
              >
                <Hotel className="h-6 w-6 mx-auto mb-2 text-amber-500" />
                <p className="text-sm font-medium text-white">Room Charge</p>
                <p className="text-xs text-zinc-500">Room {guest?.roomNumber}</p>
                {overLimit && <p className="text-[10px] text-red-400 mt-1">Over limit</p>}
              </button>
            )}
            <button
              onClick={() => setSelectedMethod("card")}
              className={`p-4 rounded-xl border text-center transition-all ${
                selectedMethod === "card" ? "border-amber-500 bg-amber-500/10" : "border-zinc-800 bg-zinc-900/50 hover:border-zinc-700"
              }`}
            >
              <CreditCard className="h-6 w-6 mx-auto mb-2 text-blue-400" />
              <p className="text-sm font-medium text-white">Card</p>
            </button>
            <button
              onClick={() => setSelectedMethod("cash")}
              className={`p-4 rounded-xl border text-center transition-all ${
                selectedMethod === "cash" ? "border-amber-500 bg-amber-500/10" : "border-zinc-800 bg-zinc-900/50 hover:border-zinc-700"
              }`}
            >
              <Banknote className="h-6 w-6 mx-auto mb-2 text-emerald-400" />
              <p className="text-sm font-medium text-white">Cash</p>
            </button>
          </div>
          {selectedMethod === "room_charge" && overLimit && (
            <div className="rounded-lg bg-red-500/10 border border-red-500/30 p-3 text-sm text-red-400">
              Total £{total.toFixed(2)} exceeds nightly limit of £{guest?.chargeLimitPerNight?.toFixed(2)}. Proceed with caution.
            </div>
          )}
        </div>

        <button
          onClick={closeCheck}
          disabled={!selectedMethod || closing}
          className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 disabled:bg-zinc-800 disabled:text-zinc-600 text-white font-bold rounded-xl text-lg transition-colors"
        >
          {closing ? "Closing..." : `Close Check - £${total.toFixed(2)}`}
        </button>
      </div>
    </div>
  )
}
