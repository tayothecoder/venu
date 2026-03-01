import { prisma } from "@/lib/prisma"
import { NextRequest, NextResponse } from "next/server"

export async function GET(req: NextRequest) {
  const url = new URL(req.url)
  const date = url.searchParams.get("date")
  const paymentMethod = url.searchParams.get("paymentMethod")

  const where: any = { status: "closed" }

  if (date) {
    const start = new Date(date)
    const end = new Date(date)
    end.setDate(end.getDate() + 1)
    where.closedAt = { gte: start, lt: end }
  }

  if (paymentMethod) {
    where.paymentMethod = paymentMethod
  }

  const orders = await prisma.order.findMany({
    where,
    include: {
      items: { include: { menuItem: true } },
      session: { include: { table: true, guest: true, staff: true } },
    },
    orderBy: { closedAt: "desc" },
  })

  const summary = {
    totalRevenue: orders.reduce((s, o) => s + o.total, 0),
    totalServiceCharge: orders.reduce((s, o) => s + o.serviceCharge, 0),
    byPaymentMethod: {
      room_charge: orders.filter(o => o.paymentMethod === "room_charge").reduce((s, o) => s + o.total, 0),
      card: orders.filter(o => o.paymentMethod === "card").reduce((s, o) => s + o.total, 0),
      cash: orders.filter(o => o.paymentMethod === "cash").reduce((s, o) => s + o.total, 0),
    },
    count: orders.length,
  }

  return NextResponse.json({ orders, summary })
}
