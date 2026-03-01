import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

const TIME_SLOTS = [
  "12:00", "12:30", "13:00", "13:30", "14:00",
  "17:30", "18:00", "18:30", "19:00", "19:30", "20:00", "20:30", "21:00",
]

const MAX_COVERS_PER_SLOT = 30

export async function GET(req: NextRequest, { params }: { params: { slug: string } }) {
  const date = req.nextUrl.searchParams.get("date")
  if (!date) return NextResponse.json({ error: "date required" }, { status: 400 })

  const tenant = await prisma.tenant.findUnique({ where: { slug: params.slug } })
  if (!tenant) return NextResponse.json({ error: "Not found" }, { status: 404 })

  const dayStart = new Date(date)
  const dayEnd = new Date(date)
  dayEnd.setDate(dayEnd.getDate() + 1)

  const bookings = await prisma.booking.findMany({
    where: {
      tenantId: tenant.id,
      date: { gte: dayStart, lt: dayEnd },
      status: { not: "cancelled" },
    },
    select: { timeSlot: true, partySize: true },
  })

  const coversBySlot = new Map<string, number>()
  for (const b of bookings) {
    coversBySlot.set(b.timeSlot, (coversBySlot.get(b.timeSlot) || 0) + b.partySize)
  }

  const now = new Date()
  const isToday = date === now.toISOString().slice(0, 10)

  const slots = TIME_SLOTS.map((time) => {
    const covers = coversBySlot.get(time) || 0
    let available = covers < MAX_COVERS_PER_SLOT
    if (isToday) {
      const [h, m] = time.split(":").map(Number)
      if (h < now.getHours() || (h === now.getHours() && m <= now.getMinutes())) {
        available = false
      }
    }
    return { time, available }
  })

  return NextResponse.json({ slots })
}
