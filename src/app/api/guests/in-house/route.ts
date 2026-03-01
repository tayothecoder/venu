import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"

export async function GET() {
  const now = new Date()
  const guests = await prisma.guest.findMany({
    where: {
      checkIn: { lte: now },
      checkOut: { gte: now },
    },
    orderBy: { roomNumber: "asc" },
  })
  return NextResponse.json(guests)
}
