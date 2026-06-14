import type { Metadata } from "next"
import { notFound, redirect } from "next/navigation"
import { requireUser } from "@/lib/auth-helpers"
import { prisma } from "@/lib/prisma"
import { getListingById } from "@/lib/listings"
import { ListingForm } from "@/components/listing-form"

export const metadata: Metadata = { title: "Edit listing" }

type PageParams = { params: Promise<{ id: string }> }

export default async function EditListingPage({ params }: PageParams) {
  const { id } = await params
  const user = await requireUser()
  const listing = await getListingById(id)

  if (!listing || listing.status === "REMOVED") notFound()
  if (listing.userId !== user.id) redirect(`/listings/${id}`)

  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  })

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-semibold">Edit listing</h1>
      <ListingForm
        categories={categories}
        listingId={listing.id}
        initial={{
          title: listing.title,
          categoryId: listing.categoryId,
          condition: listing.condition,
          description: listing.description,
          estimatedValue:
            listing.estimatedValueInr != null ? String(listing.estimatedValueInr) : "",
          acceptsCash: listing.acceptsCash,
          acceptsSwap: listing.acceptsSwap,
          city: listing.city ?? "",
          state: listing.state ?? "",
          images: listing.images.map((img) => img.url),
        }}
      />
    </div>
  )
}
