"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/prisma"
import { requireUser } from "@/lib/auth-helpers"
import {
  listingInputSchema,
  type ListingInput,
} from "@/lib/validations/listing"

export type ActionResult =
  | { ok: true; id: string }
  | { ok: false; error: string }

const VALID_STATUSES = ["ACTIVE", "RESERVED", "TRADED", "REMOVED"] as const
type ListingStatus = (typeof VALID_STATUSES)[number]

export async function createListing(input: ListingInput): Promise<ActionResult> {
  const user = await requireUser()

  const parsed = listingInputSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" }
  }
  const data = parsed.data

  const listing = await prisma.listing.create({
    data: {
      userId: user.id,
      title: data.title,
      description: data.description,
      categoryId: data.categoryId,
      condition: data.condition,
      estimatedValueInr: data.estimatedValueInr ?? null,
      acceptsCash: data.acceptsCash,
      acceptsSwap: data.acceptsSwap,
      city: data.city ?? null,
      state: data.state ?? null,
      images: {
        create: data.images.map((url, i) => ({ url, sortOrder: i })),
      },
    },
    select: { id: true },
  })

  revalidatePath("/")
  revalidatePath("/search")
  return { ok: true, id: listing.id }
}

export async function updateListing(
  id: string,
  input: ListingInput
): Promise<ActionResult> {
  const user = await requireUser()

  const existing = await prisma.listing.findUnique({
    where: { id },
    select: { userId: true },
  })
  if (!existing) return { ok: false, error: "Listing not found" }
  if (existing.userId !== user.id) {
    return { ok: false, error: "You can only edit your own listings" }
  }

  const parsed = listingInputSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" }
  }
  const data = parsed.data

  // Replace images wholesale — simplest correct approach for an edit form.
  await prisma.$transaction([
    prisma.listingImage.deleteMany({ where: { listingId: id } }),
    prisma.listing.update({
      where: { id },
      data: {
        title: data.title,
        description: data.description,
        categoryId: data.categoryId,
        condition: data.condition,
        estimatedValueInr: data.estimatedValueInr ?? null,
        acceptsCash: data.acceptsCash,
        acceptsSwap: data.acceptsSwap,
        city: data.city ?? null,
        state: data.state ?? null,
        images: {
          create: data.images.map((url, i) => ({ url, sortOrder: i })),
        },
      },
    }),
  ])

  revalidatePath(`/listings/${id}`)
  revalidatePath("/search")
  revalidatePath("/dashboard")
  return { ok: true, id }
}

export async function setListingStatus(
  id: string,
  status: ListingStatus
): Promise<ActionResult> {
  const user = await requireUser()

  const existing = await prisma.listing.findUnique({
    where: { id },
    select: { userId: true },
  })
  if (!existing) return { ok: false, error: "Listing not found" }
  if (existing.userId !== user.id) {
    return { ok: false, error: "Not your listing" }
  }
  if (!VALID_STATUSES.includes(status)) {
    return { ok: false, error: "Invalid status" }
  }

  await prisma.listing.update({ where: { id }, data: { status } })

  revalidatePath(`/listings/${id}`)
  revalidatePath("/dashboard")
  revalidatePath("/search")
  return { ok: true, id }
}

// Soft-delete: keep the row (offers/conversations reference it) but hide it.
export async function deleteListing(id: string): Promise<ActionResult> {
  return setListingStatus(id, "REMOVED")
}
