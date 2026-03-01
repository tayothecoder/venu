import { prisma } from "@/lib/prisma"
import { NextRequest, NextResponse } from "next/server"

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { tableId, guestId, partySize, name, isResident } = body

  if (!tableId || !partySize) {
    return NextResponse.json({ error: "tableId and partySize required" }, { status: 400 })
  }

  // Check table is available
  const table = await prisma.table.findUnique({ where: { id: tableId } })
  if (!table || table.status !== "available") {
    return NextResponse.json({ error: "Table is not available" }, { status: 400 })
  }

  // Get first staff member as fallback
  const staffMember = await prisma.staff.findFirst({ where: { role: "host" } })
  if (!staffMember) {
    return NextResponse.json({ error: "No staff found" }, { status: 500 })
  }

  const checkNumber = `CHK-${Date.now().toString(36).toUpperCase()}`

  const [seating] = await prisma.$transaction([
    prisma.seatingSession.create({
      data: {
        tableId,
        guestId: isResident ? guestId : null,
        staffId: staffMember.id,
        partySize,
        status: "seated",
        chargeToRoom: isResident && !!guestId,
        notes: !isResident && name ? `Walk-in: ${name}` : null,
      },
      include: { table: true, guest: true },
    }),
    prisma.table.update({
      where: { id: tableId },
      data: { status: "seated" },
    }),
  ])

  return NextResponse.json({ ...seating, checkNumber })
}

export async function GET() {
  const sessions = await prisma.seatingSession.findMany({
    where: { status: "seated" },
    include: { table: true, guest: true, staff: true },
    orderBy: { seatedAt: "desc" },
  })
  return NextResponse.json(sessions)
}
