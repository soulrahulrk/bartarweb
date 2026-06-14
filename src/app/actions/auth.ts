"use server"

import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { signIn, signOut } from "@/auth"
import { createDevSession, DEV_SESSION_COOKIE } from "@/lib/dev-auth"

export async function signInWithGoogle() {
  await signIn("google", { redirectTo: "/" })
}

export async function signInWithEmail(formData: FormData) {
  const email = String(formData.get("email") ?? "")
  await signIn("resend", { email, redirectTo: "/" })
}

export async function signOutAction() {
  await signOut({ redirectTo: "/" })
}

// Dev-only "sign in as" — creates/reuses a user by email and a real database
// session, bypassing OAuth/email so the app can be tested with multiple
// accounts locally. Never reachable in production (see signin page).
export async function signInDev(formData: FormData) {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Dev login is disabled in production")
  }

  const email = String(formData.get("email") ?? "")
  const name = String(formData.get("name") ?? "")
  if (!email.trim()) return

  const { sessionToken, expires } = await createDevSession(email, name)

  const cookieStore = await cookies()
  cookieStore.set(DEV_SESSION_COOKIE, sessionToken, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    expires,
  })

  redirect("/")
}
