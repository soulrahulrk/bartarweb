import { NextRequest, NextResponse } from "next/server"
import { createDevSession, DEV_SESSION_COOKIE } from "@/lib/dev-auth"

// Dev-only helper for scripted/curl-based testing — issues a real database
// session for the given email. Returns 404 outside development.
export async function GET(req: NextRequest) {
  if (process.env.NODE_ENV === "production") {
    return new NextResponse("Not found", { status: 404 })
  }

  const email = req.nextUrl.searchParams.get("email")
  const name = req.nextUrl.searchParams.get("name") ?? ""
  if (!email) return NextResponse.json({ error: "email is required" }, { status: 400 })

  const { sessionToken, expires } = await createDevSession(email, name)

  const res = NextResponse.json({ ok: true })
  res.cookies.set(DEV_SESSION_COOKIE, sessionToken, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    expires,
  })
  return res
}
