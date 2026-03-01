import { prisma } from "@/lib/prisma"
import { NextRequest, NextResponse } from "next/server"

export async function POST(req: NextRequest) {
  const { sessionId } = await req.json()
  if (!sessionId) return NextResponse.json({ error: "sessionId required" }, { status: 400 })

  // Check if order already exists for this session
  const existing = await prisma.order.findFirst({
    where: { sessionId, status: { not: "closed" } },
    include: { items: { include: { menuItem: true } } },
  })
  if (existing) return NextResponse.json(existing)

  const order = await prisma.order.create({
    data: { sessionId },
    include: { items: { include: { menuItem: true } } },
  })
  return NextResponse.json(order)
}
