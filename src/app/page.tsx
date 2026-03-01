"use client"

import Link from "next/link"
import { UtensilsCrossed, CalendarDays, LayoutGrid, Monitor, Hotel, Receipt, ChevronRight, Sparkles } from "lucide-react"

const features = [
  { icon: CalendarDays, title: "Online Bookings", desc: "Beautiful branded booking pages. Customers self-serve, you stay in control." },
  { icon: LayoutGrid, title: "Table Management", desc: "Visual floor plans, real-time status, smart seating suggestions." },
  { icon: UtensilsCrossed, title: "Point of Sale", desc: "Course-aware ordering with seat tracking and split billing." },
  { icon: Monitor, title: "Kitchen & Bar Displays", desc: "Live order routing to kitchen and bar with ready notifications." },
  { icon: Hotel, title: "Hotel Integration", desc: "PMS-connected room charging for hotel restaurants." },
  { icon: Receipt, title: "Digital Reconciliation", desc: "End-of-day reports, charge tracking, full audit trail." },
]

const pricing = [
  { name: "Starter", price: "£49", period: "/mo", desc: "Single venue, up to 50 bookings/day", cta: "Get Started", highlight: false },
  { name: "Professional", price: "£99", period: "/mo", desc: "Multi-venue, POS, kitchen displays, unlimited bookings", cta: "Get Started", highlight: true },
  { name: "Enterprise", price: "Custom", period: "", desc: "Hotel integration, PMS, multi-property, dedicated support", cta: "Contact Us", highlight: false },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      {/* Nav */}
      <nav className="border-b border-zinc-800/50 backdrop-blur-sm sticky top-0 z-50 bg-zinc-950/80">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-amber-500 flex items-center justify-center">
              <UtensilsCrossed className="h-4 w-4 text-zinc-950" />
            </div>
            <span className="font-bold text-lg">Venu</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-sm text-zinc-400 hover:text-white transition-colors">Sign In</Link>
            <Link href="/setup" className="text-sm bg-amber-500 text-zinc-950 px-4 py-2 rounded-lg font-semibold hover:bg-amber-400 transition-colors">Get Started Free</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-24 pb-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-sm mb-8">
            <Sparkles className="h-3.5 w-3.5" />
            Restaurant Intelligence Platform
          </div>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6">
            Run your restaurant<br />
            <span className="text-amber-500">like it&apos;s 2026</span>
          </h1>
          <p className="text-xl text-zinc-400 max-w-2xl mx-auto mb-10">
            Bookings, table management, POS, kitchen displays, and hotel integration - all in one platform built for hospitality professionals.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link href="/setup" className="bg-amber-500 text-zinc-950 px-8 py-3 rounded-lg font-semibold text-lg hover:bg-amber-400 transition-colors inline-flex items-center gap-2">
              Get Started Free <ChevronRight className="h-5 w-5" />
            </Link>
            <Link href="/book/quarter-house" className="border border-zinc-700 text-zinc-300 px-8 py-3 rounded-lg font-semibold text-lg hover:border-zinc-500 hover:text-white transition-colors">
              See Demo
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6 border-t border-zinc-800/50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4">Everything you need</h2>
          <p className="text-zinc-400 text-center mb-16 max-w-xl mx-auto">From the first booking to end-of-day reconciliation, Venu handles the lot.</p>
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((f) => (
              <div key={f.title} className="p-6 rounded-2xl border border-zinc-800 bg-zinc-900/30 hover:border-zinc-700 transition-colors">
                <div className="h-10 w-10 rounded-lg bg-amber-500/10 flex items-center justify-center mb-4">
                  <f.icon className="h-5 w-5 text-amber-500" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
                <p className="text-sm text-zinc-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-20 px-6 border-t border-zinc-800/50">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4">Simple pricing</h2>
          <p className="text-zinc-400 text-center mb-16">No hidden fees. Cancel anytime.</p>
          <div className="grid md:grid-cols-3 gap-6">
            {pricing.map((p) => (
              <div key={p.name} className={`p-8 rounded-2xl border ${p.highlight ? "border-amber-500 bg-amber-500/5" : "border-zinc-800 bg-zinc-900/30"}`}>
                <h3 className="text-lg font-semibold mb-1">{p.name}</h3>
                <div className="flex items-baseline gap-1 mb-4">
                  <span className="text-4xl font-bold">{p.price}</span>
                  <span className="text-zinc-400">{p.period}</span>
                </div>
                <p className="text-sm text-zinc-400 mb-8">{p.desc}</p>
                <Link href="/setup" className={`block text-center py-2.5 rounded-lg font-semibold text-sm transition-colors ${p.highlight ? "bg-amber-500 text-zinc-950 hover:bg-amber-400" : "border border-zinc-700 text-zinc-300 hover:border-zinc-500"}`}>
                  {p.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-800/50 py-12 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded bg-amber-500 flex items-center justify-center">
              <UtensilsCrossed className="h-3 w-3 text-zinc-950" />
            </div>
            <span className="font-semibold text-sm">Venu</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-zinc-500">
            <Link href="/login" className="hover:text-zinc-300">Sign In</Link>
            <Link href="/setup" className="hover:text-zinc-300">Get Started</Link>
          </div>
          <p className="text-xs text-zinc-600">© 2026 Venu. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
