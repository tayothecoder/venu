import "next-auth"

declare module "next-auth" {
  interface Session {
    user: {
      id: string
      name: string
      email: string
      role: string
      venueId: string | null
    }
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role: string
    venueId: string | null
  }
}
