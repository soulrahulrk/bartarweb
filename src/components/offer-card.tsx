import Link from "next/link"
import Image from "next/image"
import { ImageOff, MessageSquare } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { formatInr, timeAgo } from "@/lib/format"
import type { OfferWithRelations } from "@/lib/offers"
import { OfferActions } from "@/components/offer-actions"

const STATUS_VARIANT: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  PENDING: "secondary",
  ACCEPTED: "default",
  REJECTED: "destructive",
  WITHDRAWN: "outline",
}

const STATUS_LABEL: Record<string, string> = {
  PENDING: "Pending",
  ACCEPTED: "Accepted",
  REJECTED: "Rejected",
  WITHDRAWN: "Withdrawn",
}

export function OfferCard({
  offer,
  perspective,
}: {
  offer: OfferWithRelations
  perspective: "received" | "sent"
}) {
  const cover = offer.listing.images[0]?.url
  const counterparty = offer.fromUser

  return (
    <div className="flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-start sm:gap-4">
      <Link
        href={`/listings/${offer.listing.id}`}
        className="relative size-16 shrink-0 overflow-hidden rounded-lg border bg-muted"
      >
        {cover ? (
          <Image src={cover} alt={offer.listing.title} fill className="object-cover" />
        ) : (
          <ImageOff className="m-auto mt-5 size-5 text-muted-foreground" />
        )}
      </Link>

      <div className="flex-1 space-y-2">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <Link href={`/listings/${offer.listing.id}`} className="font-medium hover:underline">
              {offer.listing.title}
            </Link>
            <p className="text-xs text-muted-foreground">
              {perspective === "received" ? "From " : "To listing owner · "}
              {perspective === "received" ? (
                <Link href={`/u/${counterparty.username ?? ""}`} className="hover:underline">
                  {counterparty.name ?? "Member"}
                </Link>
              ) : null}
              {" · "}
              {timeAgo(offer.createdAt)}
            </p>
          </div>
          <Badge variant={STATUS_VARIANT[offer.status]}>{STATUS_LABEL[offer.status]}</Badge>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-sm">
          {offer.cashAmountInr ? (
            <Badge variant="outline">{formatInr(offer.cashAmountInr)}</Badge>
          ) : null}
          {offer.items.map((item) => (
            <Badge key={item.id} variant="outline" className="gap-1.5">
              {item.sourceListing?.images[0]?.url ? (
                <span className="relative -ml-1 size-4 overflow-hidden rounded-full">
                  <Image
                    src={item.sourceListing.images[0].url}
                    alt=""
                    fill
                    className="object-cover"
                  />
                </span>
              ) : null}
              {item.sourceListing?.title ?? item.title ?? "Item"}
            </Badge>
          ))}
        </div>

        {offer.message ? (
          <p className="text-sm text-muted-foreground">&ldquo;{offer.message}&rdquo;</p>
        ) : null}

        <div className="flex items-center gap-2 pt-1">
          {perspective === "received" ? (
            <Avatar className="size-6">
              {counterparty.image ? (
                <AvatarImage src={counterparty.image} alt={counterparty.name ?? ""} />
              ) : null}
              <AvatarFallback className="text-[10px]">
                {(counterparty.name ?? "U").slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
          ) : null}

          <OfferActions offer={offer} perspective={perspective} />

          {offer.status === "ACCEPTED" ? (
            <Button asChild size="sm" variant="outline">
              <Link href="/messages">
                <MessageSquare className="size-4" /> Chat
              </Link>
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  )
}
