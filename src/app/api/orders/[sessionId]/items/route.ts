import { prisma } from "@/lib/prisma"
import { NextRequest, NextResponse } from "next/server"

export async function POST(req: NextRequest, { params }: { params: { sessionId: string } }) {
  const { menuItemId, seatNumber, courseLine, quantity } = await req.json()
  
  // Find or create order for session
  let order = await prisma.order.findFirst({
    where: { sessionId: params.sessionId, status: { not: "closed" } },
  })
  if (!order) {
    order = await prisma.order.create({ data: { sessionId: params.sessionId } })
  }

  const menuItem = await prisma.menuItem.findUnique({ where: { id: menuItemId } })
  if (!menuItem) return NextResponse.json({ error: "Menu item not found" }, { status: 404 })

  const item = await prisma.orderItem.create({
    data: {
      orderId: order.id,
      menuItemId,
      price: menuItem.price,
      seatNumber: seatNumber || null,
      courseLine: courseLine || 1,
      quantity: quantity || 1,
    },
    include: { menuItem: true },
  })

  // Recalculate totals
  const allItems = await prisma.orderItem.findMany({ where: { orderId: order.id } })
  const subtotal = allItems.reduce((sum, i) => sum + i.price * i.quantity, 0)
  await prisma.order.update({
    where: { id: order.id },
    data: { subtotal, total: subtotal },
  })

  return NextResponse.json(item)
}
