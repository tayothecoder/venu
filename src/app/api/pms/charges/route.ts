import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { sessionId, guestId, roomNumber, amount, description } = body

  if (!sessionId || !guestId || !roomNumber || !amount) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
  }

  const guest = await prisma.guest.findUnique({ where: { id: guestId } })
  if (!guest) return NextResponse.json({ error: "Guest not found" }, { status: 404 })
  if (!guest.chargingAllowed) {
    return NextResponse.json({ error: "Room charging not allowed for this guest", status: "declined" }, { status: 403 })
  }

  if (guest.chargeLimitPerNight) {
    const todaysCharges = await prisma.roomCharge.aggregate({
      where: {
        guestId: guest.id,
        createdAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) },
        status: { not: "declined" },
      },
      _sum: { amount: true },
    })
    if ((todaysCharges._sum.amount || 0) + amount > guest.chargeLimitPerNight) {
      return NextResponse.json({ error: "Charge exceeds daily limit", status: "declined" }, { status: 403 })
    }
  }

  const charge = await prisma.roomCharge.create({
    data: { sessionId, guestId, roomNumber, amount, description: description || "Restaurant charge", status: "posted" },
  })

  return NextResponse.json({ charge, status: "posted" })
}
