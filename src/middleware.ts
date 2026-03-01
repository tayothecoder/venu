import { withAuth } from "next-auth/middleware"
import { NextResponse } from "next/server"

const PUBLIC_PATHS = ["/", "/login", "/setup", "/book"]
const PUBLIC_API = ["/api/auth", "/api/book", "/api/tenant/branding"]

const TENANT_SLUG_REGEX = /^\/([a-z0-9-]+)\/(login|host|dashboard|floor-plan|guests|seating|reports|settings|kitchen|bar)$/

function isPublic(path: string) {
  if (PUBLIC_PATHS.some((p) => path === p || (p === "/book" && path.startsWith("/book/")))) return true
  if (PUBLIC_API.some((p) => path.startsWith(p))) return true
  if (path === "/kitchen" || path === "/bar") return true
  if (path.startsWith("/api/tenant/setup")) return true
  const slugMatch = path.match(/^\/([a-z0-9-]+)\/login$/)
  if (slugMatch) return true
  return false
}

function addSecurityHeaders(res: NextResponse) {
  res.headers.set("X-Content-Type-Options", "nosniff")
  res.headers.set("X-Frame-Options", "DENY")
  res.headers.set("X-XSS-Protection", "1; mode=block")
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin")
  res.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
  return res
}

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token
    const path = req.nextUrl.pathname

    if (path.startsWith("/admin")) {
      if (!token?.isSuperAdmin) {
        return addSecurityHeaders(NextResponse.redirect(new URL("/login", req.url)))
      }
    }

    if (token?.role === "host" && path === "/dashboard") {
      return addSecurityHeaders(NextResponse.redirect(new URL("/host", req.url)))
    }

    if (token?.isSuperAdmin && path === "/login") {
      return addSecurityHeaders(NextResponse.redirect(new URL("/admin", req.url)))
    }

    return addSecurityHeaders(NextResponse.next())
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        if (isPublic(req.nextUrl.pathname)) return true
        return !!token
      },
    },
  }
)

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
}
