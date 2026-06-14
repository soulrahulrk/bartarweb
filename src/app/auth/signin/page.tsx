import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { Repeat2 } from "lucide-react"
import { auth } from "@/auth"
import { signInWithGoogle, signInWithEmail, signInDev } from "@/app/actions/auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"

export const metadata: Metadata = { title: "Sign in" }

const hasGoogle = !!(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET)
const hasEmail = !!process.env.AUTH_RESEND_KEY
const hasDevLogin = process.env.NODE_ENV !== "production"

export default async function SignInPage() {
  const session = await auth()
  if (session?.user) redirect("/")

  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-16">
      <Link href="/" className="mb-6 flex items-center gap-2 text-lg font-semibold">
        <Repeat2 className="size-6 text-primary" /> Barter
      </Link>
      <Card className="w-full">
        <CardHeader className="text-center">
          <CardTitle>Welcome back</CardTitle>
          <CardDescription>Sign in to post items and make offers.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {hasGoogle ? (
            <form action={signInWithGoogle}>
              <Button type="submit" variant="outline" className="w-full">
                Continue with Google
              </Button>
            </form>
          ) : null}

          {hasGoogle && hasEmail ? (
            <div className="flex items-center gap-3">
              <Separator className="flex-1" />
              <span className="text-xs text-muted-foreground">or</span>
              <Separator className="flex-1" />
            </div>
          ) : null}

          {hasEmail ? (
            <form action={signInWithEmail} className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  required
                  placeholder="you@example.com"
                />
              </div>
              <Button type="submit" className="w-full">
                Email me a magic link
              </Button>
            </form>
          ) : null}

          {!hasGoogle && !hasEmail && !hasDevLogin ? (
            <p className="rounded-md bg-muted p-3 text-center text-sm text-muted-foreground">
              No sign-in providers configured yet. Add{" "}
              <code className="font-mono">AUTH_GOOGLE_ID</code> /{" "}
              <code className="font-mono">AUTH_RESEND_KEY</code> to{" "}
              <code className="font-mono">.env</code> to enable sign-in.
            </p>
          ) : null}

          {hasDevLogin ? (
            <>
              {hasGoogle || hasEmail ? (
                <div className="flex items-center gap-3">
                  <Separator className="flex-1" />
                  <span className="text-xs text-muted-foreground">or (dev only)</span>
                  <Separator className="flex-1" />
                </div>
              ) : null}
              <form action={signInDev} className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="dev-email">Email</Label>
                  <Input id="dev-email" name="email" type="email" required placeholder="alice@test.com" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="dev-name">Name</Label>
                  <Input id="dev-name" name="name" type="text" placeholder="Alice" />
                </div>
                <Button type="submit" variant="secondary" className="w-full">
                  Dev login (no password)
                </Button>
              </form>
            </>
          ) : null}
        </CardContent>
      </Card>
      <p className="mt-6 text-center text-xs text-muted-foreground">
        By continuing you agree to trade responsibly and follow local laws.
      </p>
    </div>
  )
}
