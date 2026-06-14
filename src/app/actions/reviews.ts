"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/prisma"
import { requireUser } from "@/lib/auth-helpers"
import { reviewInputSchema, type ReviewInput } from "@/lib/validations/review"

export type ActionResult = { ok: true } | { ok: false; error: string }

export async function createReview(input: ReviewInput): Promise<ActionResult> {
  const user = await requireUser()

  const parsed = reviewInputSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid review" }
  }
  const data = parsed.data

  const conversation = await prisma.conversation.findUnique({
    where: { id: data.conversationId },
    select: { id: true, buyerId: true, sellerId: true },
  })
  if (!conversation) return { ok: false, error: "Conversation not found" }
  if (conversation.buyerId !== user.id && conversation.sellerId !== user.id) {
    return { ok: false, error: "You're not part of this trade" }
  }

  const revieweeId = conversation.buyerId === user.id ? conversation.sellerId : conversation.buyerId

  const existing = await prisma.review.findUnique({
    where: { conversationId_reviewerId: { conversationId: conversation.id, reviewerId: user.id } },
  })
  if (existing) return { ok: false, error: "You've already reviewed this trade" }

  await prisma.$transaction(async (tx) => {
    await tx.review.create({
      data: {
        conversationId: conversation.id,
        reviewerId: user.id,
        revieweeId,
        rating: data.rating,
        comment: data.comment || null,
      },
    })

    const agg = await tx.review.aggregate({
      where: { revieweeId },
      _avg: { rating: true },
      _count: true,
    })
    await tx.user.update({
      where: { id: revieweeId },
      data: { ratingAvg: agg._avg.rating, ratingCount: agg._count },
    })

    await tx.notification.create({
      data: {
        userId: revieweeId,
        type: "REVIEW_RECEIVED",
        payload: { conversationId: conversation.id, rating: data.rating },
      },
    })
  })

  revalidatePath(`/messages/${conversation.id}`)
  return { ok: true }
}
