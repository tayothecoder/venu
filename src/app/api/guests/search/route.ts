import { prisma } from "@/lib/prisma"
import { NextRequest, NextResponse } from "next/server"

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim()
  if (!q) return NextResponse.json([])

  const guests = await prisma.guest.findMany({
    where: {
      OR: [
        { roomNumber: { contains: q } },
        { firstName: { contains: q } },
        { lastName: { contains: q } },
      ],
    },
    take: 10,
    orderBy: { roomNumber: "asc" },
  })

  return NextResponse.json(guests)
}
