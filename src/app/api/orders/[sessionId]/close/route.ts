import { prisma } from "@/lib/prisma"
import { NextRequest, NextResponse } from "next/server"

export async function POST(req: NextRequest, { params }: { params: { sessionId: string } }) {
  const { paymentMethod, serviceChargePercent } = await req.json()

  const order = await prisma.order.findFirst({
    where: { sessionId: params.sessionId, status: { not: "closed" } },
    include: { items: true },
  })
  if (!order) return NextResponse.json({ error: "No open order" }, { status: 404 })

  const subtotal = order.items.reduce((sum, i) => sum + i.price * i.quantity, 0)
  const scPct = serviceChargePercent ?? 10
  const serviceCharge = Math.round(subtotal * scPct) / 100
  const total = subtotal + serviceCharge

  const updated = await prisma.order.update({
    where: { id: order.id },
    data: {
      status: "closed",
      subtotal,
      serviceCharge,
      total,
      paymentMethod,
      closedAt: new Date(),
    },
  })

  // If room charge, create a room charge record
  if (paymentMethod === "room_charge") {
    const session = await prisma.seatingSession.findUnique({
      where: { id: params.sessionId },
      include: { guest: true },
    })
    if (session?.guest) {
      await prisma.roomCharge.create({
        data: {
          sessionId: params.sessionId,
          guestId: session.guest.id,
          roomNumber: session.guest.roomNumber,
          amount: total,
          description: `Check #${order.id.slice(-8).toUpperCase()} - Quarter House`,
          status: "posted",
        },
      })
    }
  }

  return NextResponse.json(updated)
}
