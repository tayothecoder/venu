import { prisma } from "@/lib/prisma"
import { NextRequest, NextResponse } from "next/server"

export async function GET(_req: NextRequest, { params }: { params: { sessionId: string } }) {
  const order = await prisma.order.findFirst({
    where: { sessionId: params.sessionId, status: { not: "closed" } },
    include: {
      items: { include: { menuItem: true }, orderBy: { createdAt: "asc" } },
      session: { include: { table: true, guest: true, staff: true } },
    },
  })
  if (!order) return NextResponse.json(null)
  return NextResponse.json(order)
}
