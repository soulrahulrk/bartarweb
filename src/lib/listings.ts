import { cache } from "react"
import type { Prisma } from "@prisma/client"
import { prisma } from "@/lib/prisma"
import type { ListingSearchParams } from "@/lib/validations/listing"

export const PAGE_SIZE = 24

// Shared select for listing cards (grid views).
const cardSelect = {
  id: true,
  title: true,
  estimatedValueInr: true,
  acceptsCash: true,
  acceptsSwap: true,
  city: true,
  state: true,
  status: true,
  createdAt: true,
  category: { select: { name: true, slug: true } },
  images: {
    select: { url: true },
    orderBy: { sortOrder: "asc" },
    take: 1,
  },
  user: { select: { id: true, name: true, username: true, image: true } },
} satisfies Prisma.ListingSelect

export type ListingCardData = Prisma.ListingGetPayload<{ select: typeof cardSelect }>

function buildWhere(params: Partial<ListingSearchParams>): Prisma.ListingWhereInput {
  const where: Prisma.ListingWhereInput = { status: "ACTIVE" }

  if (params.q) {
    where.OR = [
      { title: { contains: params.q, mode: "insensitive" } },
      { description: { contains: params.q, mode: "insensitive" } },
    ]
  }
  if (params.category) where.category = { slug: params.category }
  if (params.city) where.city = { contains: params.city, mode: "insensitive" }
  if (params.condition) where.condition = params.condition
  if (params.swap === "cash") where.acceptsCash = true
  if (params.swap === "swap") where.acceptsSwap = true

  return where
}

export async function getListings(params: Partial<ListingSearchParams>) {
  const page = Math.max(1, params.page ?? 1)
  const where = buildWhere(params)

  const [items, total] = await Promise.all([
    prisma.listing.findMany({
      where,
      select: cardSelect,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.listing.count({ where }),
  ])

  return {
    items,
    total,
    page,
    pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)),
  }
}

export async function getRecentListings(take = 8) {
  return prisma.listing.findMany({
    where: { status: "ACTIVE" },
    select: cardSelect,
    orderBy: { createdAt: "desc" },
    take,
  })
}

// Cached per-request so a page + its generateMetadata share one query.
export const getListingById = cache(async (id: string) => {
  return prisma.listing.findUnique({
    where: { id },
    include: {
      images: { orderBy: { sortOrder: "asc" } },
      category: true,
      user: {
        select: {
          id: true,
          name: true,
          username: true,
          image: true,
          city: true,
          state: true,
          createdAt: true,
        },
      },
    },
  })
})

export async function getListingsByUserId(userId: string, opts?: { onlyActive?: boolean }) {
  return prisma.listing.findMany({
    where: {
      userId,
      ...(opts?.onlyActive ? { status: "ACTIVE" } : {}),
    },
    select: cardSelect,
    orderBy: { createdAt: "desc" },
  })
}

export async function getFavoriteListingsForUser(userId: string) {
  const favorites = await prisma.favorite.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: { listing: { select: cardSelect } },
  })
  return favorites.map((f) => f.listing)
}

// The offerer's own active listings — used as swap items when making an offer.
export async function getMyActiveListingsForOffer(userId: string) {
  return prisma.listing.findMany({
    where: { userId, status: "ACTIVE" },
    select: {
      id: true,
      title: true,
      images: { select: { url: true }, orderBy: { sortOrder: "asc" }, take: 1 },
    },
    orderBy: { createdAt: "desc" },
  })
}
