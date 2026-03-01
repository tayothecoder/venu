import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireSuperAdmin } from "@/lib/admin-auth"
import bcrypt from "bcryptjs"

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const { error } = await requireSuperAdmin()
  if (error) return error

  const body = await req.json()
  const { name, email, password, role } = body

  if (!name || !email || !role) {
    return NextResponse.json({ error: "Name, email, and role are required" }, { status: 400 })
  }

  const existing = await prisma.staff.findUnique({ where: { email } })
  if (existing) return NextResponse.json({ error: "Email already in use" }, { status: 400 })

  const tenant = await prisma.tenant.findUnique({
    where: { id: params.id },
    include: { venues: { take: 1 } },
  })
  if (!tenant) return NextResponse.json({ error: "Tenant not found" }, { status: 404 })

  const generatedPassword = password || `${tenant.slug.replace(/-/g, "")}2026!`
  const hash = await bcrypt.hash(generatedPassword, 10)

  const staff = await prisma.staff.create({
    data: {
      name, email, passwordHash: hash, role,
      venueId: tenant.venues[0]?.id || null,
      tenantId: tenant.id,
    },
  })

  return NextResponse.json({ staff, password: generatedPassword }, { status: 201 })
}
