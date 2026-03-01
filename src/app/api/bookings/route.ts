import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const staff = await prisma.staff.findUnique({ where: { email: session.user.email! } })
  if (!staff?.tenantId) return NextResponse.json({ error: "No tenant" }, { status: 403 })

  const date = req.nextUrl.searchParams.get("date")
  const status = req.nextUrl.searchParams.get("status")

  const where: any = { tenantId: staff.tenantId }
  if (date) {
    const dayStart = new Date(date)
    const dayEnd = new Date(date)
    dayEnd.setDate(dayEnd.getDate() + 1)
    where.date = { gte: dayStart, lt: dayEnd }
  }
  if (status) where.status = status

  const bookings = await prisma.booking.findMany({
    where,
    include: { table: { select: { number: true } } },
    orderBy: [{ date: "asc" }, { timeSlot: "asc" }],
  })

  return NextResponse.json(bookings)
}
