import { redirect } from "next/navigation"
import { auth } from "@/auth"
import { env } from "@/env"

/**
 * Returns the current session, or null if signed out.
 * Use in server components / actions where auth is optional.
 */
export async function getSession() {
  return auth()
}

/**
 * Returns the current user, redirecting to sign-in if not authenticated.
 * Use to guard protected pages and mutations.
 */
export async function requireUser() {
  const session = await auth()
  if (!session?.user?.id) {
    redirect("/auth/signin")
  }
  return session.user
}

const ADMIN_EMAILS = new Set(
  (env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
)

export function isAdminEmail(email?: string | null) {
  return !!email && ADMIN_EMAILS.has(email.toLowerCase())
}

/**
 * Returns the current user, redirecting if not an admin (per ADMIN_EMAILS env var).
 */
export async function requireAdmin() {
  const user = await requireUser()
  if (!isAdminEmail(user.email)) {
    redirect("/")
  }
  return user
}
