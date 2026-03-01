import { NextRequest, NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import { prisma } from "@/lib/prisma"
import { tenantSetupSchema } from "@/lib/validations"
import { rateLimit, getClientIp } from "@/lib/security"

export async function POST(req: NextRequest) {
  const ip = getClientIp(req)
  const { ok } = rateLimit(`setup:${ip}`, 3, 3600_000)
  if (!ok) return NextResponse.json({ error: "Too many requests" }, { status: 429 })

  const body = await req.json()
  const parsed = tenantSetupSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten().fieldErrors }, { status: 400 })

  const d = parsed.data

  const existing = await prisma.tenant.findUnique({ where: { slug: d.slug } })
  if (existing) return NextResponse.json({ error: "Slug already taken" }, { status: 409 })

  const existingEmail = await prisma.staff.findUnique({ where: { email: d.adminEmail } })
  if (existingEmail) return NextResponse.json({ error: "Email already in use" }, { status: 409 })

  const hash = await bcrypt.hash(d.adminPassword, 10)

  const tenant = await prisma.tenant.create({
    data: {
      name: d.name,
      slug: d.slug,
      phone: d.phone || null,
      email: d.email || null,
      address: d.address || null,
      city: d.city || null,
      postcode: d.postcode || null,
      description: d.description || null,
      isHotel: d.isHotel || false,
      currency: d.currency || "GBP",
      serviceCharge: d.serviceCharge ?? 10,
      primaryColor: d.primaryColor || "#f59e0b",
      secondaryColor: d.secondaryColor || "#18181b",
      venues: {
        create: {
          name: d.venueName,
          type: d.venueType,
          hotelId: d.slug,
        },
      },
      staff: {
        create: {
          name: d.adminName,
          email: d.adminEmail,
          passwordHash: hash,
          role: "admin",
        },
      },
    },
    include: { venues: true },
  })

  // Link staff to venue
  const venue = tenant.venues[0]
  if (venue) {
    await prisma.staff.updateMany({
      where: { tenantId: tenant.id },
      data: { venueId: venue.id },
    })
  }

  return NextResponse.json({ id: tenant.id, slug: tenant.slug })
}
