import type { Metadata } from "next"
import { requireUser } from "@/lib/auth-helpers"
import { getFavoriteListingsForUser } from "@/lib/listings"
import { ListingGrid } from "@/components/listing-grid"

export const metadata: Metadata = { title: "Saved" }

export default async function FavoritesPage() {
  const user = await requireUser()
  const listings = await getFavoriteListingsForUser(user.id)

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-semibold">Saved listings</h1>
      <ListingGrid
        listings={listings}
        emptyMessage="You haven't saved anything yet. Tap the heart on a listing to save it here."
      />
    </div>
  )
}
