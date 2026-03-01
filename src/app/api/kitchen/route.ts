import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"

export async function GET() {
  const items = await prisma.orderItem.findMany({
    where: {
      sentToKitchen: true,
      isReady: false,
      menuItem: { routeTo: "kitchen" },
      order: { status: { not: "closed" } },
    },
    include: {
      menuItem: true,
      order: {
        include: {
          session: { include: { table: true } },
        },
      },
    },
    orderBy: { createdAt: "asc" },
  })

  // Group by order
  const grouped: Record<string, { table: number; orderId: string; createdAt: string; items: typeof items }> = {}
  for (const item of items) {
    const key = item.orderId
    if (!grouped[key]) {
      grouped[key] = {
        table: item.order.session.table.number,
        orderId: item.orderId,
        createdAt: item.createdAt.toISOString(),
        items: [],
      }
    }
    grouped[key].items.push(item)
  }

  return NextResponse.json(Object.values(grouped))
}
