import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(_req: NextRequest, { params }: { params: { slug: string } }) {
  const tenant = await prisma.tenant.findUnique({
    where: { slug: params.slug },
    select: {
      id: true, name: true, slug: true, logo: true,
      primaryColor: true, secondaryColor: true,
      phone: true, email: true, address: true, city: true,
      description: true, active: true,
    },
  })

  if (!tenant || !tenant.active) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  return NextResponse.json(tenant)
}
