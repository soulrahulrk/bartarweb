"use client"

import { useState, useTransition } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Bell, HandCoins, CheckCircle2, XCircle, MessageSquare, Star } from "lucide-react"
import { markAllNotificationsRead } from "@/app/actions/notifications"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { timeAgo } from "@/lib/format"
import type { NotificationType } from "@prisma/client"

type NotificationItem = {
  id: string
  type: NotificationType
  readAt: Date | null
  createdAt: Date
}

const META: Record<NotificationType, { label: string; icon: typeof Bell }> = {
  OFFER_RECEIVED: { label: "You received a new offer", icon: HandCoins },
  OFFER_ACCEPTED: { label: "Your offer was accepted", icon: CheckCircle2 },
  OFFER_REJECTED: { label: "Your offer was not accepted", icon: XCircle },
  NEW_MESSAGE: { label: "New message", icon: MessageSquare },
  REVIEW_RECEIVED: { label: "You received a new review", icon: Star },
}

export function NotificationBell({
  notifications,
  unreadCount,
}: {
  notifications: NotificationItem[]
  unreadCount: number
}) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [, startTransition] = useTransition()

  function handleOpenChange(next: boolean) {
    setOpen(next)
    if (next && unreadCount > 0) {
      startTransition(async () => {
        await markAllNotificationsRead()
        router.refresh()
      })
    }
  }

  return (
    <DropdownMenu open={open} onOpenChange={handleOpenChange}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="size-5" />
          {unreadCount > 0 ? (
            <span className="absolute right-1.5 top-1.5 flex size-2 rounded-full bg-primary" />
          ) : null}
          <span className="sr-only">Notifications</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel>Notifications</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {notifications.length === 0 ? (
          <p className="px-2 py-4 text-center text-sm text-muted-foreground">
            No notifications yet.
          </p>
        ) : (
          notifications.map((n) => {
            const meta = META[n.type]
            const Icon = meta.icon
            const href = n.type === "NEW_MESSAGE" ? "/messages" : "/offers"
            return (
              <DropdownMenuItem key={n.id} asChild>
                <Link href={href} className="flex items-start gap-2.5">
                  <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <span className="flex-1">
                    <span className={!n.readAt ? "font-medium" : ""}>{meta.label}</span>
                    <span className="block text-xs text-muted-foreground">
                      {timeAgo(n.createdAt)}
                    </span>
                  </span>
                </Link>
              </DropdownMenuItem>
            )
          })
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
