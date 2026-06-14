import type { Metadata } from "next"
import { requireUser } from "@/lib/auth-helpers"
import { prisma } from "@/lib/prisma"
import { ListingForm } from "@/components/listing-form"

export const metadata: Metadata = { title: "Post an item" }

export default async function NewListingPage() {
  await requireUser()
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  })

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-1 text-2xl font-semibold">Post an item</h1>
      <p className="mb-6 text-muted-foreground">
        Tell people what you have and what you&apos;d like in return.
      </p>
      <ListingForm categories={categories} />
    </div>
  )
}
