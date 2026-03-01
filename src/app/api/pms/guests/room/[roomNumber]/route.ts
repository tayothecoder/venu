import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(_req: NextRequest, { params }: { params: { roomNumber: string } }) {
  const guest = await prisma.guest.findFirst({
    where: { roomNumber: params.roomNumber, checkIn: { lte: new Date() }, checkOut: { gte: new Date() } },
  })
  if (!guest) return NextResponse.json({ error: "Guest not found" }, { status: 404 })
  return NextResponse.json({ guest })
}
