import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

const menuItemSchema = z.object({
  name: z.string().min(1).max(100),
  category: z.string().min(1).max(50),
  price: z.number().min(0),
  routeTo: z.string().min(1).max(20),
})

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const staff = await prisma.staff.findUnique({ where: { email: session.user.email! } })
  if (!staff?.tenantId || !staff.venueId) return NextResponse.json({ error: "No tenant" }, { status: 403 })

  const body = await req.json()
  const items = Array.isArray(body) ? body : [body]

  const validated = items.map((item) => menuItemSchema.safeParse(item))
  if (validated.some((v) => !v.success)) return NextResponse.json({ error: "Invalid input" }, { status: 400 })

  const created = await Promise.all(
    validated.map((v) =>
      prisma.menuItem.create({ data: { ...v.data!, venueId: staff.venueId! } })
    )
  )

  return NextResponse.json(created)
}
