import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { bookingSchema } from "@/lib/validations"
import { rateLimit, getClientIp } from "@/lib/security"

export async function GET(_req: NextRequest, { params }: { params: { slug: string } }) {
  const tenant = await prisma.tenant.findUnique({
    where: { slug: params.slug },
    select: { id: true, name: true, slug: true, logo: true, primaryColor: true, secondaryColor: true, phone: true, address: true, city: true, description: true },
  })
  if (!tenant) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json(tenant)
}

export async function POST(req: NextRequest, { params }: { params: { slug: string } }) {
  const ip = getClientIp(req)
  const { ok } = rateLimit(`booking:${ip}`, 10, 3600_000)
  if (!ok) return NextResponse.json({ error: "Too many requests" }, { status: 429 })

  const tenant = await prisma.tenant.findUnique({
    where: { slug: params.slug },
    include: { venues: { take: 1 } },
  })
  if (!tenant || !tenant.venues[0]) return NextResponse.json({ error: "Not found" }, { status: 404 })

  const body = await req.json()
  const parsed = bookingSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten().fieldErrors }, { status: 400 })

  const { customerName, customerEmail, customerPhone, partySize, date, timeSlot, notes, dietaryNotes, specialOccasion } = parsed.data

  const booking = await prisma.booking.create({
    data: {
      tenantId: tenant.id,
      venueId: tenant.venues[0].id,
      customerName,
      customerEmail: customerEmail || null,
      customerPhone: customerPhone || null,
      partySize,
      date: new Date(date),
      timeSlot,
      notes: notes || null,
      dietaryNotes: dietaryNotes || null,
      specialOccasion: specialOccasion || null,
      source: "online",
    },
  })

  return NextResponse.json({ id: booking.id, status: booking.status })
}
