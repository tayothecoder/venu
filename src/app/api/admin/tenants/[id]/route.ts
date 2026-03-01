import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireSuperAdmin } from "@/lib/admin-auth"

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const { error } = await requireSuperAdmin()
  if (error) return error

  const tenant = await prisma.tenant.findUnique({
    where: { id: params.id },
    include: {
      venues: {
        include: {
          tables: { orderBy: { number: "asc" } },
          menuItems: { orderBy: { category: "asc" } },
          staff: true,
        },
      },
      staff: { orderBy: { name: "asc" } },
      bookings: { orderBy: { date: "desc" }, take: 50 },
    },
  })

  if (!tenant) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json(tenant)
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const { error } = await requireSuperAdmin()
  if (error) return error

  const body = await req.json()
  const {
    name, slug, logo, primaryColor, secondaryColor, phone, email, website,
    address, city, postcode, description, currency, serviceCharge, timezone,
    isHotel, active,
  } = body

  if (slug) {
    const existing = await prisma.tenant.findFirst({ where: { slug, NOT: { id: params.id } } })
    if (existing) return NextResponse.json({ error: "Slug already taken" }, { status: 400 })
  }

  const tenant = await prisma.tenant.update({
    where: { id: params.id },
    data: {
      ...(name !== undefined && { name }),
      ...(slug !== undefined && { slug }),
      ...(logo !== undefined && { logo }),
      ...(primaryColor !== undefined && { primaryColor }),
      ...(secondaryColor !== undefined && { secondaryColor }),
      ...(phone !== undefined && { phone }),
      ...(email !== undefined && { email }),
      ...(website !== undefined && { website }),
      ...(address !== undefined && { address }),
      ...(city !== undefined && { city }),
      ...(postcode !== undefined && { postcode }),
      ...(description !== undefined && { description }),
      ...(currency !== undefined && { currency }),
      ...(serviceCharge !== undefined && { serviceCharge }),
      ...(timezone !== undefined && { timezone }),
      ...(isHotel !== undefined && { isHotel }),
      ...(active !== undefined && { active }),
    },
  })

  return NextResponse.json(tenant)
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const { error } = await requireSuperAdmin()
  if (error) return error

  const tenant = await prisma.tenant.findUnique({
    where: { id: params.id },
    include: { venues: true },
  })
  if (!tenant) return NextResponse.json({ error: "Not found" }, { status: 404 })

  const venueIds = tenant.venues.map((v) => v.id)

  await prisma.orderItem.deleteMany({ where: { order: { session: { table: { venueId: { in: venueIds } } } } } })
  await prisma.order.deleteMany({ where: { session: { table: { venueId: { in: venueIds } } } } })
  await prisma.roomCharge.deleteMany({ where: { session: { table: { venueId: { in: venueIds } } } } })
  await prisma.seatingSession.deleteMany({ where: { table: { venueId: { in: venueIds } } } })
  await prisma.booking.deleteMany({ where: { tenantId: params.id } })
  await prisma.menuItem.deleteMany({ where: { venueId: { in: venueIds } } })
  await prisma.auditLog.deleteMany({ where: { staff: { tenantId: params.id } } })
  await prisma.table.deleteMany({ where: { venueId: { in: venueIds } } })
  await prisma.staff.deleteMany({ where: { tenantId: params.id } })
  await prisma.venue.deleteMany({ where: { tenantId: params.id } })
  await prisma.tenant.delete({ where: { id: params.id } })

  return NextResponse.json({ success: true })
}
