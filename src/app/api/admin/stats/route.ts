import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireSuperAdmin } from "@/lib/admin-auth"

export async function GET() {
  const { error } = await requireSuperAdmin()
  if (error) return error

  const now = new Date()
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())

  const [tenantCount, activeBookings, totalRevenue, recentBookings, recentTenants] = await Promise.all([
    prisma.tenant.count(),
    prisma.booking.count({ where: { date: { gte: todayStart }, status: "confirmed" } }),
    prisma.order.aggregate({ where: { status: "closed" }, _sum: { total: true } }),
    prisma.booking.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
      include: { tenant: { select: { name: true, slug: true } } },
    }),
    prisma.tenant.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
  ])

  return NextResponse.json({
    tenantCount,
    activeBookings,
    totalRevenue: totalRevenue._sum.total || 0,
    recentBookings,
    recentTenants,
  })
}
