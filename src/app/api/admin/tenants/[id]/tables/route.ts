import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireSuperAdmin } from "@/lib/admin-auth"

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const { error } = await requireSuperAdmin()
  if (error) return error

  const body = await req.json()
  const { tables } = body

  const tenant = await prisma.tenant.findUnique({
    where: { id: params.id },
    include: { venues: { take: 1 } },
  })
  if (!tenant || !tenant.venues[0]) {
    return NextResponse.json({ error: "Tenant or venue not found" }, { status: 404 })
  }

  const created = []
  for (const t of tables) {
    const table = await prisma.table.create({
      data: {
        venueId: tenant.venues[0].id,
        number: t.number,
        capacity: t.capacity,
        xPosition: t.xPosition ?? 0,
        yPosition: t.yPosition ?? 0,
      },
    })
    created.push(table)
  }

  return NextResponse.json(created, { status: 201 })
}
