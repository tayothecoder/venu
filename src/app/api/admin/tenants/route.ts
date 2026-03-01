import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireSuperAdmin } from "@/lib/admin-auth"
import bcrypt from "bcryptjs"

export async function GET() {
  const { error } = await requireSuperAdmin()
  if (error) return error

  const tenants = await prisma.tenant.findMany({
    include: {
      _count: { select: { staff: true, bookings: true, venues: true } },
      venues: { include: { _count: { select: { tables: true } } } },
    },
    orderBy: { createdAt: "desc" },
  })

  const result = tenants.map((t) => ({
    ...t,
    tableCount: t.venues.reduce((sum, v) => sum + v._count.tables, 0),
    staffCount: t._count.staff,
    bookingCount: t._count.bookings,
    venueCount: t._count.venues,
  }))

  return NextResponse.json(result)
}

export async function POST(req: NextRequest) {
  const { error } = await requireSuperAdmin()
  if (error) return error

  const body = await req.json()
  const {
    name, slug, logo, primaryColor, secondaryColor, phone, email, website,
    address, city, postcode, description, currency, serviceCharge, timezone,
    isHotel, adminEmail, adminName,
  } = body

  if (!name || !slug) {
    return NextResponse.json({ error: "Name and slug are required" }, { status: 400 })
  }

  const existing = await prisma.tenant.findUnique({ where: { slug } })
  if (existing) {
    return NextResponse.json({ error: "Slug already taken" }, { status: 400 })
  }

  const tenant = await prisma.tenant.create({
    data: {
      name, slug,
      logo: logo || null,
      primaryColor: primaryColor || "#f59e0b",
      secondaryColor: secondaryColor || "#18181b",
      phone: phone || null, email: email || null, website: website || null,
      address: address || null, city: city || null, postcode: postcode || null,
      description: description || null,
      currency: currency || "GBP",
      serviceCharge: serviceCharge ?? 10,
      timezone: timezone || "Europe/London",
      isHotel: isHotel || false,
    },
  })

  const venue = await prisma.venue.create({
    data: {
      name, hotelId: slug.toUpperCase(), type: isHotel ? "hotel_restaurant" : "restaurant",
      tenantId: tenant.id,
    },
  })

  const generatedEmail = adminEmail || `admin@${slug}.venu.app`
  const generatedPassword = `${slug.replace(/-/g, "")}2026!`
  const hash = await bcrypt.hash(generatedPassword, 10)

  const admin = await prisma.staff.create({
    data: {
      name: adminName || `${name} Admin`,
      email: generatedEmail,
      passwordHash: hash,
      role: "admin",
      venueId: venue.id,
      tenantId: tenant.id,
    },
  })

  return NextResponse.json({
    tenant, venue,
    credentials: { email: generatedEmail, password: generatedPassword },
  }, { status: 201 })
}
