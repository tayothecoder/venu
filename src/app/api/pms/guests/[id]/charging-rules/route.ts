import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

const PACKAGE_INCLUDES: Record<string, string[]> = {
  room_only: [],
  bb: ["breakfast"],
  dbb: ["breakfast", "dinner"],
  full_board: ["breakfast", "lunch", "dinner"],
}

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const guest = await prisma.guest.findUnique({ where: { id: params.id } })
  if (!guest) return NextResponse.json({ error: "Guest not found" }, { status: 404 })

  const todaysCharges = await prisma.roomCharge.aggregate({
    where: {
      guestId: guest.id,
      createdAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) },
      status: { not: "declined" },
    },
    _sum: { amount: true },
  })

  return NextResponse.json({
    guestId: guest.id,
    roomNumber: guest.roomNumber,
    packageType: guest.packageType,
    includedMeals: PACKAGE_INCLUDES[guest.packageType] || [],
    chargingAllowed: guest.chargingAllowed,
    chargeLimitPerNight: guest.chargeLimitPerNight,
    chargedToday: todaysCharges._sum.amount || 0,
    remainingLimit: guest.chargeLimitPerNight ? guest.chargeLimitPerNight - (todaysCharges._sum.amount || 0) : null,
    vipStatus: guest.vipStatus,
  })
}
