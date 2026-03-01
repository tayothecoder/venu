"use client"

import { useRouter } from "next/navigation"
import { Hotel, Footprints, UtensilsCrossed, ClipboardList, Monitor } from "lucide-react"

export default function HostPage() {
  const router = useRouter()

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 p-6">
      <div className="mb-12 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-500">
          <UtensilsCrossed className="h-8 w-8 text-zinc-950" />
        </div>
        <h1 className="text-3xl font-bold text-white">Venu</h1>
        <p className="mt-1 text-zinc-500">Select guest type</p>
      </div>

      <div className="grid w-full max-w-3xl gap-6 md:grid-cols-3">
        <button
          onClick={() => router.push("/host/resident")}
          className="group flex flex-col items-center justify-center gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-10 transition-all hover:border-amber-500/50 hover:bg-zinc-900 active:scale-[0.98]"
        >
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-amber-500/10 transition-colors group-hover:bg-amber-500/20">
            <Hotel className="h-10 w-10 text-amber-500" />
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-white">Resident</p>
            <p className="mt-1 text-sm text-zinc-500">Hotel guest</p>
          </div>
        </button>

        <button
          onClick={() => router.push("/host/walk-in")}
          className="group flex flex-col items-center justify-center gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-10 transition-all hover:border-amber-500/50 hover:bg-zinc-900 active:scale-[0.98]"
        >
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-amber-500/10 transition-colors group-hover:bg-amber-500/20">
            <Footprints className="h-10 w-10 text-amber-500" />
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-white">Walk-In</p>
            <p className="mt-1 text-sm text-zinc-500">Non-resident</p>
          </div>
        </button>

        <button
          onClick={() => router.push("/host/till")}
          className="group flex flex-col items-center justify-center gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-10 transition-all hover:border-emerald-500/50 hover:bg-zinc-900 active:scale-[0.98]"
        >
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-emerald-500/10 transition-colors group-hover:bg-emerald-500/20">
            <Monitor className="h-10 w-10 text-emerald-500" />
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-white">Till</p>
            <p className="mt-1 text-sm text-zinc-500">POS / Orders</p>
          </div>
        </button>
      </div>

      <button
        onClick={() => router.push("/host/checks")}
        className="mt-6 flex items-center gap-2 text-amber-500 hover:text-amber-400 transition-colors"
      >
        <ClipboardList className="h-5 w-5" />
        <span className="text-sm font-medium">Open Checks</span>
      </button>
    </div>
  )
}
