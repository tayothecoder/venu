import { prisma } from "@/lib/prisma"
import { NextRequest, NextResponse } from "next/server"

export async function POST(_req: NextRequest, { params }: { params: { sessionId: string } }) {
  const order = await prisma.order.findFirst({
    where: { sessionId: params.sessionId, status: { not: "closed" } },
  })
  if (!order) return NextResponse.json({ error: "No open order" }, { status: 404 })

  // Mark all unsent items as sent
  await prisma.orderItem.updateMany({
    where: { orderId: order.id, sentToKitchen: false },
    data: { sentToKitchen: true },
  })

  await prisma.order.update({
    where: { id: order.id },
    data: { status: "sent" },
  })

  return NextResponse.json({ success: true })
}
