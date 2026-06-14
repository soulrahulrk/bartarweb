"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/prisma"
import { requireUser } from "@/lib/auth-helpers"
import { createOfferSchema, type CreateOfferInput } from "@/lib/validations/offer"

export type ActionResult =
  | { ok: true; id: string }
  | { ok: false; error: string }

export async function createOffer(input: CreateOfferInput): Promise<ActionResult> {
  const user = await requireUser()

  const parsed = createOfferSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid offer" }
  }
  const data = parsed.data

  const listing = await prisma.listing.findUnique({
    where: { id: data.listingId },
    select: { id: true, userId: true, status: true, acceptsCash: true, acceptsSwap: true },
  })
  if (!listing || listing.status !== "ACTIVE") {
    return { ok: false, error: "This listing is no longer available" }
  }
  if (listing.userId === user.id) {
    return { ok: false, error: "You can't make an offer on your own listing" }
  }
  if (data.type !== "ITEM" && !listing.acceptsCash) {
    return { ok: false, error: "This listing doesn't accept cash offers" }
  }
  if (data.type !== "CASH" && !listing.acceptsSwap) {
    return { ok: false, error: "This listing doesn't accept item swaps" }
  }

  // Validate any referenced source listings belong to the offerer and are active.
  const sourceIds = data.items.map((i) => i.sourceListingId).filter((id): id is string => !!id)
  if (sourceIds.length > 0) {
    const owned = await prisma.listing.count({
      where: { id: { in: sourceIds }, userId: user.id, status: "ACTIVE" },
    })
    if (owned !== sourceIds.length) {
      return { ok: false, error: "One of your selected items is no longer available" }
    }
  }

  const offer = await prisma.offer.create({
    data: {
      listingId: data.listingId,
      fromUserId: user.id,
      type: data.type,
      cashAmountInr: data.cashAmountInr ?? null,
      message: data.message ?? null,
      items: {
        create: data.items.map((item) => ({
          sourceListingId: item.sourceListingId ?? null,
          title: item.title ?? null,
          description: item.description ?? null,
          imageUrl: item.imageUrl ?? null,
        })),
      },
    },
    select: { id: true },
  })

  await prisma.notification.create({
    data: {
      userId: listing.userId,
      type: "OFFER_RECEIVED",
      payload: { offerId: offer.id, listingId: listing.id },
    },
  })

  revalidatePath("/offers")
  revalidatePath(`/listings/${listing.id}`)
  return { ok: true, id: offer.id }
}

export async function acceptOffer(offerId: string): Promise<ActionResult> {
  const user = await requireUser()

  const offer = await prisma.offer.findUnique({
    where: { id: offerId },
    select: {
      id: true,
      status: true,
      fromUserId: true,
      listing: { select: { id: true, userId: true, status: true } },
    },
  })
  if (!offer) return { ok: false, error: "Offer not found" }
  if (offer.listing.userId !== user.id) {
    return { ok: false, error: "Only the listing owner can accept offers" }
  }
  if (offer.status !== "PENDING") {
    return { ok: false, error: "This offer has already been resolved" }
  }
  if (offer.listing.status !== "ACTIVE") {
    return { ok: false, error: "This listing is no longer active" }
  }

  await prisma.$transaction(async (tx) => {
    await tx.offer.update({ where: { id: offer.id }, data: { status: "ACCEPTED" } })

    // Reject all other pending offers on this listing.
    const others = await tx.offer.findMany({
      where: { listingId: offer.listing.id, status: "PENDING", id: { not: offer.id } },
      select: { id: true, fromUserId: true },
    })
    if (others.length > 0) {
      await tx.offer.updateMany({
        where: { id: { in: others.map((o) => o.id) } },
        data: { status: "REJECTED" },
      })
      await tx.notification.createMany({
        data: others.map((o) => ({
          userId: o.fromUserId,
          type: "OFFER_REJECTED" as const,
          payload: { offerId: o.id, listingId: offer.listing.id },
        })),
      })
    }

    await tx.listing.update({ where: { id: offer.listing.id }, data: { status: "RESERVED" } })

    await tx.conversation.upsert({
      where: { listingId_buyerId: { listingId: offer.listing.id, buyerId: offer.fromUserId } },
      update: { offerId: offer.id },
      create: {
        listingId: offer.listing.id,
        buyerId: offer.fromUserId,
        sellerId: offer.listing.userId,
        offerId: offer.id,
      },
    })

    await tx.notification.create({
      data: {
        userId: offer.fromUserId,
        type: "OFFER_ACCEPTED",
        payload: { offerId: offer.id, listingId: offer.listing.id },
      },
    })
  })

  revalidatePath("/offers")
  revalidatePath(`/listings/${offer.listing.id}`)
  revalidatePath("/messages")
  return { ok: true, id: offer.id }
}

export async function rejectOffer(offerId: string): Promise<ActionResult> {
  const user = await requireUser()

  const offer = await prisma.offer.findUnique({
    where: { id: offerId },
    select: {
      id: true,
      status: true,
      fromUserId: true,
      listing: { select: { id: true, userId: true } },
    },
  })
  if (!offer) return { ok: false, error: "Offer not found" }
  if (offer.listing.userId !== user.id) {
    return { ok: false, error: "Only the listing owner can reject offers" }
  }
  if (offer.status !== "PENDING") {
    return { ok: false, error: "This offer has already been resolved" }
  }

  await prisma.$transaction([
    prisma.offer.update({ where: { id: offer.id }, data: { status: "REJECTED" } }),
    prisma.notification.create({
      data: {
        userId: offer.fromUserId,
        type: "OFFER_REJECTED",
        payload: { offerId: offer.id, listingId: offer.listing.id },
      },
    }),
  ])

  revalidatePath("/offers")
  return { ok: true, id: offer.id }
}

export async function withdrawOffer(offerId: string): Promise<ActionResult> {
  const user = await requireUser()

  const offer = await prisma.offer.findUnique({
    where: { id: offerId },
    select: { id: true, status: true, fromUserId: true },
  })
  if (!offer) return { ok: false, error: "Offer not found" }
  if (offer.fromUserId !== user.id) {
    return { ok: false, error: "You can only withdraw your own offers" }
  }
  if (offer.status !== "PENDING") {
    return { ok: false, error: "This offer has already been resolved" }
  }

  await prisma.offer.update({ where: { id: offer.id }, data: { status: "WITHDRAWN" } })

  revalidatePath("/offers")
  return { ok: true, id: offer.id }
}
