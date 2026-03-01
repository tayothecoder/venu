import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireSuperAdmin } from "@/lib/admin-auth"

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const { error } = await requireSuperAdmin()
  if (error) return error

  const body = await req.json()
  const { items } = body

  const tenant = await prisma.tenant.findUnique({
    where: { id: params.id },
    include: { venues: { take: 1 } },
  })
  if (!tenant || !tenant.venues[0]) {
    return NextResponse.json({ error: "Tenant or venue not found" }, { status: 404 })
  }

  const created = []
  for (const item of items) {
    const menuItem = await prisma.menuItem.create({
      data: {
        venueId: tenant.venues[0].id,
        name: item.name,
        category: item.category,
        price: item.price,
        routeTo: item.routeTo || "kitchen",
        available: item.available ?? true,
      },
    })
    created.push(menuItem)
  }

  return NextResponse.json(created, { status: 201 })
}
