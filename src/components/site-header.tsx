import Link from "next/link"
import { Plus, Search, Repeat2 } from "lucide-react"
import { auth } from "@/auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { UserMenu } from "@/components/user-menu"
import { NotificationBell } from "@/components/notification-bell"
import { getRecentNotifications, getUnreadNotificationCount } from "@/lib/notifications"
import { isAdminEmail } from "@/lib/auth-helpers"

export async function SiteHeader() {
  const session = await auth()
  const user = session?.user

  let notifications: Awaited<ReturnType<typeof getRecentNotifications>> = []
  let unreadCount = 0
  if (user) {
    ;[notifications, unreadCount] = await Promise.all([
      getRecentNotifications(user.id),
      getUnreadNotificationCount(user.id),
    ])
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:gap-4">
        <Link href="/" className="flex shrink-0 items-center gap-2 font-semibold">
          <Repeat2 className="size-6 text-primary" />
          <span className="hidden sm:inline">Barter</span>
        </Link>

        <form action="/search" className="relative flex-1 max-w-xl">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            name="q"
            placeholder="Search items to swap…"
            className="pl-9"
            aria-label="Search listings"
          />
        </form>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <Button asChild size="sm" className="gap-1.5">
            <Link href="/listings/new">
              <Plus className="size-4" />
              <span className="hidden sm:inline">Post item</span>
            </Link>
          </Button>

          {user ? (
            <>
              <NotificationBell notifications={notifications} unreadCount={unreadCount} />
              <UserMenu
                name={user.name}
                email={user.email}
                image={user.image}
                username={user.username}
                isAdmin={isAdminEmail(user.email)}
              />
            </>
          ) : (
            <Button asChild variant="outline" size="sm">
              <Link href="/auth/signin">Sign in</Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  )
}
