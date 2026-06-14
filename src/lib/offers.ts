import { prisma } from "@/lib/prisma"

const offerInclude = {
  fromUser: {
    select: { id: true, name: true, username: true, image: true },
  },
  listing: {
    select: {
      id: true,
      title: true,
      status: true,
      estimatedValueInr: true,
      userId: true,
      images: { select: { url: true }, orderBy: { sortOrder: "asc" as const }, take: 1 },
    },
  },
  items: {
    include: {
      sourceListing: {
        select: {
          id: true,
          title: true,
          images: { select: { url: true }, orderBy: { sortOrder: "asc" as const }, take: 1 },
        },
      },
    },
  },
} as const

// Offers made on listings the current user owns.
export async function getReceivedOffers(userId: string) {
  return prisma.offer.findMany({
    where: { listing: { userId } },
    include: offerInclude,
    orderBy: { createdAt: "desc" },
  })
}

// Offers the current user has made on other people's listings.
export async function getSentOffers(userId: string) {
  return prisma.offer.findMany({
    where: { fromUserId: userId },
    include: offerInclude,
    orderBy: { createdAt: "desc" },
  })
}

export type OfferWithRelations = Awaited<ReturnType<typeof getReceivedOffers>>[number]
