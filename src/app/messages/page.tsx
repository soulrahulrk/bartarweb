import type { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"
import { ImageOff, MessageSquareOff } from "lucide-react"
import { requireUser } from "@/lib/auth-helpers"
import { getConversationsForUser } from "@/lib/conversations"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { timeAgo } from "@/lib/format"

export const metadata: Metadata = { title: "Messages" }

export default async function MessagesPage() {
  const user = await requireUser()
  const conversations = await getConversationsForUser(user.id)

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-semibold">Messages</h1>

      {conversations.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed py-16 text-center text-muted-foreground">
          <MessageSquareOff className="size-8" />
          <p>No conversations yet. Accepted offers will start a chat here.</p>
        </div>
      ) : (
        <div className="divide-y rounded-xl border">
          {conversations.map((c) => {
            const other = c.buyerId === user.id ? c.seller : c.buyer
            const cover = c.listing.images[0]?.url
            const lastMessage = c.messages[0]

            return (
              <Link
                key={c.id}
                href={`/messages/${c.id}`}
                className="flex items-center gap-3 p-3 transition-colors hover:bg-accent"
              >
                <div className="relative size-12 shrink-0 overflow-hidden rounded-lg border bg-muted">
                  {cover ? (
                    <Image src={cover} alt={c.listing.title} fill className="object-cover" />
                  ) : (
                    <ImageOff className="m-auto mt-3.5 size-4 text-muted-foreground" />
                  )}
                </div>

                <Avatar className="size-9 shrink-0">
                  {other.image ? <AvatarImage src={other.image} alt={other.name ?? ""} /> : null}
                  <AvatarFallback className="text-xs">
                    {(other.name ?? "U").slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate font-medium">{other.name ?? "Member"}</p>
                    {lastMessage ? (
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {timeAgo(lastMessage.createdAt)}
                      </span>
                    ) : null}
                  </div>
                  <p className="truncate text-sm text-muted-foreground">{c.listing.title}</p>
                  {lastMessage ? (
                    <p className="truncate text-sm text-muted-foreground">
                      {lastMessage.senderId === user.id ? "You: " : ""}
                      {lastMessage.body}
                    </p>
                  ) : null}
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
