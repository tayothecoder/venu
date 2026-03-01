import { prisma } from "@/lib/prisma"
import { NextRequest, NextResponse } from "next/server"

export async function DELETE(_req: NextRequest, { params }: { params: { sessionId: string; itemId: string } }) {
  const item = await prisma.orderItem.findUnique({ where: { id: params.itemId } })
  if (!item) return NextResponse.json({ error: "Item not found" }, { status: 404 })

  await prisma.orderItem.delete({ where: { id: params.itemId } })

  // Recalculate totals
  const allItems = await prisma.orderItem.findMany({ where: { orderId: item.orderId } })
  const subtotal = allItems.reduce((sum, i) => sum + i.price * i.quantity, 0)
  await prisma.order.update({
    where: { id: item.orderId },
    data: { subtotal, total: subtotal },
  })

  return NextResponse.json({ success: true })
}
