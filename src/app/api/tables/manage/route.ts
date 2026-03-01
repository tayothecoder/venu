import { prisma } from "@/lib/prisma"
import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const tenantId = (session.user as any).tenantId
  if (!tenantId) return NextResponse.json({ error: "No tenant" }, { status: 403 })

  const venue = await prisma.venue.findFirst({ where: { tenantId } })
  if (!venue) return NextResponse.json({ error: "No venue found" }, { status: 404 })

  const body = await req.json()
  const { number, capacity, xPosition, yPosition } = body

  if (!number || !capacity) {
    return NextResponse.json({ error: "Table number and capacity required" }, { status: 400 })
  }

  const existing = await prisma.table.findFirst({
    where: { venueId: venue.id, number },
  })
  if (existing) {
    return NextResponse.json({ error: `Table ${number} already exists` }, { status: 409 })
  }

  const table = await prisma.table.create({
    data: {
      venueId: venue.id,
      number,
      capacity,
      xPosition: xPosition ?? 0,
      yPosition: yPosition ?? 0,
    },
  })

  return NextResponse.json(table, { status: 201 })
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const tenantId = (session.user as any).tenantId
  if (!tenantId) return NextResponse.json({ error: "No tenant" }, { status: 403 })

  const { searchParams } = new URL(req.url)
  const tableId = searchParams.get("id")
  if (!tableId) return NextResponse.json({ error: "Table id required" }, { status: 400 })

  const table = await prisma.table.findUnique({
    where: { id: tableId },
    include: { venue: true },
  })
  if (!table || table.venue.tenantId !== tenantId) {
    return NextResponse.json({ error: "Table not found" }, { status: 404 })
  }

  if (table.status !== "available") {
    return NextResponse.json({ error: "Cannot delete a table that is currently in use" }, { status: 400 })
  }

  await prisma.table.delete({ where: { id: tableId } })
  return NextResponse.json({ ok: true })
}

export async function PUT(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const tenantId = (session.user as any).tenantId
  if (!tenantId) return NextResponse.json({ error: "No tenant" }, { status: 403 })

  const body = await req.json()
  const { id, number, capacity } = body

  if (!id) return NextResponse.json({ error: "Table id required" }, { status: 400 })

  const table = await prisma.table.findUnique({
    where: { id },
    include: { venue: true },
  })
  if (!table || table.venue.tenantId !== tenantId) {
    return NextResponse.json({ error: "Table not found" }, { status: 404 })
  }

  const updated = await prisma.table.update({
    where: { id },
    data: {
      ...(number !== undefined && { number }),
      ...(capacity !== undefined && { capacity }),
    },
  })

  return NextResponse.json(updated)
}
