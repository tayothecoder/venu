import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

export async function GET() {
  const session = await getServerSession(authOptions)
  const tenantId = (session?.user as any)?.tenantId

  const where: any = {}
  if (tenantId) {
    where.venue = { tenantId }
  }

  const raw = await prisma.table.findMany({
    where,
    orderBy: { number: "asc" },
    include: {
      sessions: {
        where: { status: "seated" },
        take: 1,
        orderBy: { seatedAt: "desc" },
        include: {
          guest: true,
          orders: { take: 1, select: { total: true, items: { select: { id: true } } } },
        },
      },
    },
  })

  const tables = raw.map(t => {
    const s = t.sessions[0] || null
    return {
      ...t,
      session: s ? {
        id: s.id,
        partySize: s.partySize,
        guestName: s.guest ? `${s.guest.firstName} ${s.guest.lastName}` : (s.notes?.replace("Walk-in: ", "") || "Walk-in"),
        roomNumber: s.guest?.roomNumber || null,
        seatedAt: s.seatedAt,
        order: s.orders?.[0] ? { total: s.orders[0].total, itemCount: s.orders[0].items.length } : null,
      } : null,
    }
  })

  return NextResponse.json(tables)
}
