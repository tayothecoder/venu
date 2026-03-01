import { prisma } from "@/lib/prisma"
import { NextRequest, NextResponse } from "next/server"

export async function POST(_req: NextRequest, { params }: { params: { itemId: string } }) {
  const item = await prisma.orderItem.update({
    where: { id: params.itemId },
    data: { isReady: true },
  })
  return NextResponse.json(item)
}
