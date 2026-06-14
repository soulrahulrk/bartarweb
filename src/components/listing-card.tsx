import Link from "next/link"
import Image from "next/image"
import { ImageOff, MapPin } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { formatInr, timeAgo } from "@/lib/format"
import type { ListingCardData } from "@/lib/listings"

export function ListingCard({ listing }: { listing: ListingCardData }) {
  const cover = listing.images[0]?.url
  const price = formatInr(listing.estimatedValueInr)

  return (
    <Link
      href={`/listings/${listing.id}`}
      className="group flex flex-col overflow-hidden rounded-xl border transition-shadow hover:shadow-md"
    >
      <div className="relative aspect-square overflow-hidden bg-muted">
        {cover ? (
          <Image
            src={cover}
            alt={listing.title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground">
            <ImageOff className="size-8" />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <p className="font-semibold">{price ?? "Open to offers"}</p>
        <h3 className="line-clamp-2 text-sm text-foreground/90">{listing.title}</h3>

        <div className="mt-0.5 flex flex-wrap gap-1">
          {listing.acceptsSwap ? (
            <Badge variant="secondary" className="text-[10px]">
              Swap
            </Badge>
          ) : null}
          {listing.acceptsCash ? (
            <Badge variant="secondary" className="text-[10px]">
              Cash
            </Badge>
          ) : null}
        </div>

        <div className="mt-auto flex items-center justify-between pt-1 text-xs text-muted-foreground">
          <span className="flex items-center gap-0.5 truncate">
            {listing.city ? (
              <>
                <MapPin className="size-3 shrink-0" />
                <span className="truncate">{listing.city}</span>
              </>
            ) : null}
          </span>
          <span className="shrink-0">{timeAgo(listing.createdAt)}</span>
        </div>
      </div>
    </Link>
  )
}
