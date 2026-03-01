import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"

export async function GET() {
  const items = await prisma.menuItem.findMany({
    where: { available: true },
    orderBy: { name: "asc" },
  })
  
  const grouped: Record<string, typeof items> = {}
  for (const item of items) {
    if (!grouped[item.category]) grouped[item.category] = []
    grouped[item.category].push(item)
  }
  
  return NextResponse.json(grouped)
}
