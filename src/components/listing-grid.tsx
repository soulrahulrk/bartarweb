import { PackageOpen } from "lucide-react"
import { ListingCard } from "@/components/listing-card"
import type { ListingCardData } from "@/lib/listings"

export function ListingGrid({
  listings,
  emptyMessage = "No listings yet.",
}: {
  listings: ListingCardData[]
  emptyMessage?: string
}) {
  if (listings.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed py-16 text-center text-muted-foreground">
        <PackageOpen className="size-8" />
        <p>{emptyMessage}</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {listings.map((listing) => (
        <ListingCard key={listing.id} listing={listing} />
      ))}
    </div>
  )
}
