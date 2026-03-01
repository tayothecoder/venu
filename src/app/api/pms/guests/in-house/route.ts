import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  const now = new Date()
  const guests = await prisma.guest.findMany({
    where: { checkIn: { lte: now }, checkOut: { gte: now } },
    orderBy: { roomNumber: "asc" },
  })
  return NextResponse.json({ guests, count: guests.length })
}
