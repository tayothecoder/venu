import { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import bcrypt from "bcryptjs"
import { prisma } from "./prisma"

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null
        const staff = await prisma.staff.findUnique({ where: { email: credentials.email } })
        if (!staff) return null
        const valid = await bcrypt.compare(credentials.password, staff.passwordHash)
        if (!valid) return null
        if (!staff.active) return null
        return { id: staff.id, name: staff.name, email: staff.email, role: staff.role, venueId: staff.venueId, tenantId: staff.tenantId, isSuperAdmin: staff.isSuperAdmin }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role
        token.venueId = (user as any).venueId
        token.tenantId = (user as any).tenantId
        token.isSuperAdmin = (user as any).isSuperAdmin
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.sub
        ;(session.user as any).role = token.role
        ;(session.user as any).venueId = token.venueId
        ;(session.user as any).tenantId = token.tenantId
        ;(session.user as any).isSuperAdmin = token.isSuperAdmin
      }
      return session
    },
  },
  pages: { signIn: "/login" },
  session: { strategy: "jwt" },
  secret: process.env.NEXTAUTH_SECRET,
}
