import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { tenantSettingsSchema } from "@/lib/validations"

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const staff = await prisma.staff.findUnique({ where: { email: session.user.email! } })
  if (!staff?.tenantId) return NextResponse.json({ error: "No tenant" }, { status: 403 })
  if (staff.role !== "admin" && staff.role !== "manager") return NextResponse.json({ error: "Forbidden" }, { status: 403 })

  const body = await req.json()
  const parsed = tenantSettingsSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 })

  const updated = await prisma.tenant.update({
    where: { id: staff.tenantId },
    data: parsed.data,
  })

  return NextResponse.json(updated)
}
