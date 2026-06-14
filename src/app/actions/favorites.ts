"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/prisma"
import { requireUser } from "@/lib/auth-helpers"

export async function toggleFavorite(listingId: string): Promise<{ ok: true; favorited: boolean } | { ok: false; error: string }> {
  const user = await requireUser()

  const existing = await prisma.favorite.findUnique({
    where: { userId_listingId: { userId: user.id, listingId } },
    select: { id: true },
  })

  if (existing) {
    await prisma.favorite.delete({ where: { id: existing.id } })
    revalidatePath("/favorites")
    return { ok: true, favorited: false }
  }

  const listing = await prisma.listing.findUnique({ where: { id: listingId }, select: { id: true } })
  if (!listing) return { ok: false, error: "Listing not found" }

  await prisma.favorite.create({ data: { userId: user.id, listingId } })
  revalidatePath("/favorites")
  return { ok: true, favorited: true }
}
