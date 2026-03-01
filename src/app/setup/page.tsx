"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { UtensilsCrossed, Loader2, ChevronRight, ChevronLeft, Check } from "lucide-react"

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
}

export default function SetupPage() {
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const [name, setName] = useState("")
  const [slug, setSlug] = useState("")
  const [phone, setPhone] = useState("")
  const [email, setEmail] = useState("")
  const [address, setAddress] = useState("")
  const [city, setCity] = useState("")
  const [postcode, setPostcode] = useState("")
  const [description, setDescription] = useState("")
  const [isHotel, setIsHotel] = useState(false)
  const [primaryColor, setPrimaryColor] = useState("#f59e0b")
  const [secondaryColor, setSecondaryColor] = useState("#18181b")
  const [serviceCharge, setServiceCharge] = useState(10)

  const [venueName, setVenueName] = useState("")
  const [venueType, setVenueType] = useState("restaurant")

  const [adminName, setAdminName] = useState("")
  const [adminEmail, setAdminEmail] = useState("")
  const [adminPassword, setAdminPassword] = useState("")

  const handleNameChange = (v: string) => {
    setName(v)
    setSlug(slugify(v))
    if (!venueName) setVenueName(v)
  }

  const handleSubmit = async () => {
    setLoading(true)
    setError("")
    try {
      const res = await fetch("/api/tenant/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name, slug, phone, email, address, city, postcode, description, isHotel,
          primaryColor, secondaryColor, serviceCharge, currency: "GBP",
          venueName, venueType, adminName, adminEmail, adminPassword,
        }),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || "Setup failed")
      }
      setStep(3)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  const inputCls = "w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white text-sm placeholder:text-white/20 focus:border-amber-500/50 focus:outline-none"
  const labelCls = "text-zinc-400 text-xs font-medium mb-1 block"

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <div className="max-w-lg mx-auto px-6 py-12">
        <div className="flex items-center gap-3 mb-8">
          <div className="h-10 w-10 rounded-lg bg-amber-500 flex items-center justify-center">
            <UtensilsCrossed className="h-5 w-5 text-zinc-950" />
          </div>
          <div>
            <h1 className="font-bold text-lg">Set up your restaurant</h1>
            <p className="text-zinc-500 text-sm">Step {Math.min(step + 1, 3)} of 3</p>
          </div>
        </div>

        {/* Progress */}
        <div className="flex gap-2 mb-8">
          {[0, 1, 2].map((s) => (
            <div key={s} className={`h-1 flex-1 rounded-full ${step >= s ? "bg-amber-500" : "bg-zinc-800"}`} />
          ))}
        </div>

        {error && <p className="bg-red-500/10 text-red-400 text-sm rounded-lg px-4 py-2 mb-4">{error}</p>}

        {/* Step 0: Business Info */}
        {step === 0 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold mb-2">Business Details</h2>
            <div>
              <label className={labelCls}>Business Name *</label>
              <input value={name} onChange={(e) => handleNameChange(e.target.value)} className={inputCls} placeholder="Quarter House" />
            </div>
            <div>
              <label className={labelCls}>URL Slug</label>
              <div className="flex items-center gap-2">
                <span className="text-zinc-500 text-sm">/book/</span>
                <input value={slug} onChange={(e) => setSlug(e.target.value)} className={inputCls} placeholder="quarter-house" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>Phone</label>
                <input value={phone} onChange={(e) => setPhone(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Email</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} />
              </div>
            </div>
            <div>
              <label className={labelCls}>Address</label>
              <input value={address} onChange={(e) => setAddress(e.target.value)} className={inputCls} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>City</label>
                <input value={city} onChange={(e) => setCity(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Postcode</label>
                <input value={postcode} onChange={(e) => setPostcode(e.target.value)} className={inputCls} />
              </div>
            </div>
            <div>
              <label className={labelCls}>Description</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className={inputCls + " resize-none"} />
            </div>
            <div className="flex items-center gap-3">
              <button onClick={() => setIsHotel(!isHotel)} className={`h-6 w-11 rounded-full transition-colors ${isHotel ? "bg-amber-500" : "bg-zinc-700"}`}>
                <div className={`h-5 w-5 rounded-full bg-white transition-transform ${isHotel ? "translate-x-5" : "translate-x-0.5"}`} />
              </button>
              <span className="text-sm text-zinc-300">This is a hotel restaurant</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>Primary Color</label>
                <div className="flex items-center gap-2">
                  <input type="color" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="h-10 w-10 rounded cursor-pointer bg-transparent border-0" />
                  <input value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className={inputCls} />
                </div>
              </div>
              <div>
                <label className={labelCls}>Secondary Color</label>
                <div className="flex items-center gap-2">
                  <input type="color" value={secondaryColor} onChange={(e) => setSecondaryColor(e.target.value)} className="h-10 w-10 rounded cursor-pointer bg-transparent border-0" />
                  <input value={secondaryColor} onChange={(e) => setSecondaryColor(e.target.value)} className={inputCls} />
                </div>
              </div>
            </div>
            <div>
              <label className={labelCls}>Service Charge %</label>
              <input type="number" value={serviceCharge} onChange={(e) => setServiceCharge(Number(e.target.value))} className={inputCls} min={0} max={30} />
            </div>
            <button onClick={() => setStep(1)} disabled={!name || !slug} className="w-full bg-amber-500 text-zinc-950 py-3 rounded-lg font-semibold text-sm disabled:opacity-50 flex items-center justify-center gap-2">
              Continue <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Step 1: Venue */}
        {step === 1 && (
          <div className="space-y-4">
            <button onClick={() => setStep(0)} className="text-zinc-500 text-sm flex items-center gap-1 hover:text-zinc-300">
              <ChevronLeft className="h-4 w-4" /> Back
            </button>
            <h2 className="text-lg font-semibold mb-2">Your Venue</h2>
            <div>
              <label className={labelCls}>Venue Name *</label>
              <input value={venueName} onChange={(e) => setVenueName(e.target.value)} className={inputCls} placeholder="Main Restaurant" />
            </div>
            <div>
              <label className={labelCls}>Type</label>
              <select value={venueType} onChange={(e) => setVenueType(e.target.value)} className={inputCls + " appearance-none"}>
                <option value="restaurant" className="bg-zinc-900">Restaurant</option>
                <option value="bar" className="bg-zinc-900">Bar</option>
                <option value="lounge" className="bg-zinc-900">Lounge</option>
                <option value="cafe" className="bg-zinc-900">Café</option>
              </select>
            </div>
            <button onClick={() => setStep(2)} disabled={!venueName} className="w-full bg-amber-500 text-zinc-950 py-3 rounded-lg font-semibold text-sm disabled:opacity-50 flex items-center justify-center gap-2">
              Continue <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Step 2: Admin */}
        {step === 2 && (
          <div className="space-y-4">
            <button onClick={() => setStep(1)} className="text-zinc-500 text-sm flex items-center gap-1 hover:text-zinc-300">
              <ChevronLeft className="h-4 w-4" /> Back
            </button>
            <h2 className="text-lg font-semibold mb-2">Admin Account</h2>
            <div>
              <label className={labelCls}>Your Name *</label>
              <input value={adminName} onChange={(e) => setAdminName(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Email *</label>
              <input type="email" value={adminEmail} onChange={(e) => setAdminEmail(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Password * (min 8 characters)</label>
              <input type="password" value={adminPassword} onChange={(e) => setAdminPassword(e.target.value)} className={inputCls} />
            </div>
            <button onClick={handleSubmit} disabled={!adminName || !adminEmail || adminPassword.length < 8 || loading} className="w-full bg-amber-500 text-zinc-950 py-3 rounded-lg font-semibold text-sm disabled:opacity-50 flex items-center justify-center gap-2">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Create Restaurant <Check className="h-4 w-4" /></>}
            </button>
          </div>
        )}

        {/* Success */}
        {step === 3 && (
          <div className="text-center py-12">
            <div className="h-16 w-16 rounded-full bg-amber-500 mx-auto mb-6 flex items-center justify-center">
              <Check className="h-8 w-8 text-zinc-950" />
            </div>
            <h2 className="text-2xl font-bold mb-2">You&apos;re all set!</h2>
            <p className="text-zinc-400 mb-8">{name} is ready to go.</p>
            <div className="space-y-3">
              <button onClick={() => router.push("/login")} className="w-full bg-amber-500 text-zinc-950 py-3 rounded-lg font-semibold text-sm">
                Sign In
              </button>
              <button onClick={() => router.push(`/book/${slug}`)} className="w-full border border-zinc-700 text-zinc-300 py-3 rounded-lg font-semibold text-sm">
                View Booking Page
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
