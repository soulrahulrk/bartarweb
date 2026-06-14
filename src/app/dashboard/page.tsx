import type { Metadata } from "next"
import Link from "next/link"
import { Plus } from "lucide-react"
import { requireUser } from "@/lib/auth-helpers"
import { getListingsByUserId } from "@/lib/listings"
import { ListingGrid } from "@/components/listing-grid"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = { title: "Dashboard" }

export default async function DashboardPage() {
  const user = await requireUser()
  const all = await getListingsByUserId(user.id)
  const listings = all.filter((l) => l.status !== "REMOVED")

  const stats = {
    active: listings.filter((l) => l.status === "ACTIVE").length,
    reserved: listings.filter((l) => l.status === "RESERVED").length,
    traded: listings.filter((l) => l.status === "TRADED").length,
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Your listings</h1>
        <Button asChild>
          <Link href="/listings/new">
            <Plus className="size-4" /> Post item
          </Link>
        </Button>
      </div>

      <div className="mb-8 grid grid-cols-3 gap-3">
        {[
          { label: "Active", value: stats.active },
          { label: "Reserved", value: stats.reserved },
          { label: "Traded", value: stats.traded },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border p-4">
            <p className="text-2xl font-bold">{s.value}</p>
            <p className="text-sm text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      <ListingGrid
        listings={listings}
        emptyMessage="You haven't posted anything yet. Post your first item to start trading."
      />
    </div>
  )
}
