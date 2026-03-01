import { prisma } from "@/lib/prisma"
import { NextRequest, NextResponse } from "next/server"

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const tableId = params.id

  await prisma.$transaction([
    prisma.seatingSession.updateMany({
      where: { tableId, status: "seated" },
      data: { status: "cleared", clearedAt: new Date() },
    }),
    prisma.table.update({
      where: { id: tableId },
      data: { status: "available" },
    }),
  ])

  return NextResponse.json({ success: true })
}
