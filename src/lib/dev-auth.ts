import { randomBytes } from "crypto"
import { prisma } from "@/lib/prisma"

export const DEV_SESSION_COOKIE = "authjs.session-token"
export const DEV_SESSION_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000

// Dev-only: create/reuse a user by email and issue a real database session.
// Lets the app be tested end-to-end with multiple accounts without real
// OAuth/email providers. Callers must ensure NODE_ENV !== "production".
export async function createDevSession(email: string, name: string) {
  const normalizedEmail = email.trim().toLowerCase()
  const user = await prisma.user.upsert({
    where: { email: normalizedEmail },
    update: {},
    create: {
      email: normalizedEmail,
      name: name.trim() || normalizedEmail.split("@")[0],
      emailVerified: new Date(),
    },
  })

  const expires = new Date(Date.now() + DEV_SESSION_MAX_AGE_MS)
  const session = await prisma.session.create({
    data: { sessionToken: randomBytes(32).toString("hex"), userId: user.id, expires },
  })

  return { sessionToken: session.sessionToken, expires, user }
}
