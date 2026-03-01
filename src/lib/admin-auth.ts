import { getServerSession } from "next-auth"
import { authOptions } from "./auth"
import { NextResponse } from "next/server"

export async function requireSuperAdmin() {
  const session = await getServerSession(authOptions)
  if (!(session?.user as any)?.isSuperAdmin) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 403 }), session: null }
  }
  return { error: null, session }
}
