import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { bookingUpdateSchema } from "@/lib/validations"

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const staff = await prisma.staff.findUnique({ where: { email: session.user.email! } })
  if (!staff?.tenantId) return NextResponse.json({ error: "No tenant" }, { status: 403 })

  const booking = await prisma.booking.findUnique({ where: { id: params.id } })
  if (!booking || booking.tenantId !== staff.tenantId) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  const body = await req.json()
  const parsed = bookingUpdateSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 })

  const updated = await prisma.booking.update({
    where: { id: params.id },
    data: parsed.data,
  })

  return NextResponse.json(updated)
}
