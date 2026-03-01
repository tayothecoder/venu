import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"

export async function GET() {
  const now = new Date()

  const [inHouseGuests, totalTables, seatedTables, activeSessions, recentSessions, vipGuests, todayCharges] = await Promise.all([
    prisma.guest.count({ where: { checkIn: { lte: now }, checkOut: { gte: now } } }),
    prisma.table.count(),
    prisma.table.count({ where: { status: "seated" } }),
    prisma.seatingSession.findMany({
      where: { status: "seated" },
      include: { guest: true, table: true },
    }),
    prisma.seatingSession.findMany({
      take: 10,
      orderBy: { seatedAt: "desc" },
      include: { guest: true, table: true, staff: true },
    }),
    prisma.guest.findMany({
      where: { checkIn: { lte: now }, checkOut: { gte: now }, vipStatus: { not: null } },
      orderBy: { roomNumber: "asc" },
    }),
    prisma.roomCharge.aggregate({
      where: { createdAt: { gte: new Date(now.getFullYear(), now.getMonth(), now.getDate()) } },
      _sum: { amount: true },
      _count: true,
    }),
  ])

  const activeCovers = activeSessions.reduce((sum, s) => sum + s.partySize, 0)

  return NextResponse.json({
    inHouseGuests,
    totalTables,
    seatedTables,
    activeCovers,
    roomChargesToday: todayCharges._sum.amount || 0,
    roomChargesCount: todayCharges._count || 0,
    recentSessions,
    vipGuests,
  })
}
