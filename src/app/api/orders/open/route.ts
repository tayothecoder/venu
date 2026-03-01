import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"

export async function GET() {
  const orders = await prisma.order.findMany({
    where: { status: { not: "closed" } },
    include: {
      items: { include: { menuItem: true } },
      session: { include: { table: true, guest: true, staff: true } },
    },
    orderBy: { createdAt: "desc" },
  })

  // Also get seated sessions without orders
  const sessionsWithoutOrders = await prisma.seatingSession.findMany({
    where: {
      status: { in: ["seated", "in_service"] },
      orders: { none: { status: { not: "closed" } } },
    },
    include: { table: true, guest: true, staff: true },
  })

  return NextResponse.json({ orders, sessionsWithoutOrders })
}
