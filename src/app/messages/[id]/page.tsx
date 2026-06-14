import type { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"
import { notFound } from "next/navigation"
import { ArrowLeft, ImageOff, Phone } from "lucide-react"
import { requireUser } from "@/lib/auth-helpers"
import { getConversationForUser, markConversationRead } from "@/lib/conversations"
import { getReviewableConversation } from "@/lib/reviews"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { MessageThread } from "@/components/message-thread"
import { ReviewDialog } from "@/components/review-dialog"

type PageParams = { params: Promise<{ id: string }> }

export const metadata: Metadata = { title: "Conversation" }

export default async function ConversationPage({ params }: PageParams) {
  const { id } = await params
  const user = await requireUser()
  const conversation = await getConversationForUser(id, user.id)
  if (!conversation) notFound()

  await markConversationRead(id, user.id)

  const other = conversation.buyerId === user.id ? conversation.seller : conversation.buyer
  const cover = conversation.listing.images[0]?.url
  const canReview =
    conversation.offer?.status === "ACCEPTED" &&
    (await getReviewableConversation(conversation.id, user.id)) !== null

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <Link
        href="/messages"
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Messages
      </Link>

      <div className="rounded-xl border">
        <div className="flex items-center gap-3 border-b p-3">
          <div className="relative size-10 shrink-0 overflow-hidden rounded-lg border bg-muted">
            {cover ? (
              <Image src={cover} alt={conversation.listing.title} fill className="object-cover" />
            ) : (
              <ImageOff className="m-auto mt-3 size-4 text-muted-foreground" />
            )}
          </div>
          <Avatar className="size-9 shrink-0">
            {other.image ? <AvatarImage src={other.image} alt={other.name ?? ""} /> : null}
            <AvatarFallback className="text-xs">
              {(other.name ?? "U").slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <Link
              href={other.username ? `/u/${other.username}` : "#"}
              className="truncate font-medium hover:underline"
            >
              {other.name ?? "Member"}
            </Link>
            <Link href={`/listings/${conversation.listing.id}`} className="block truncate text-xs text-muted-foreground hover:underline">
              {conversation.listing.title}
            </Link>
          </div>
          {other.phone ? (
            <Badge variant="secondary" className="gap-1.5 shrink-0">
              <Phone className="size-3" /> {other.phone}
            </Badge>
          ) : null}
        </div>

        <MessageThread
          conversationId={conversation.id}
          currentUserId={user.id}
          initialMessages={conversation.messages.map((m) => ({
            id: m.id,
            body: m.body,
            createdAt: m.createdAt.toISOString(),
            sender: { id: m.sender.id, name: m.sender.name, image: m.sender.image },
          }))}
        />

        {canReview ? (
          <div className="flex justify-end border-t p-3">
            <ReviewDialog conversationId={conversation.id} otherUserName={other.name ?? "this member"} />
          </div>
        ) : null}
      </div>
    </div>
  )
}
