import { prisma } from "@/lib/prisma"

export async function getReviewsForUser(userId: string, take = 20) {
  return prisma.review.findMany({
    where: { revieweeId: userId },
    orderBy: { createdAt: "desc" },
    take,
    include: {
      reviewer: { select: { id: true, name: true, username: true, image: true } },
    },
  })
}

// A reviewer can rate a trade once the listing owner has accepted an offer
// (i.e. a conversation with an accepted offer exists) and hasn't reviewed yet.
export async function getReviewableConversation(conversationId: string, userId: string) {
  const conversation = await prisma.conversation.findUnique({
    where: { id: conversationId },
    select: {
      id: true,
      buyerId: true,
      sellerId: true,
      offerId: true,
      reviews: { where: { reviewerId: userId }, select: { id: true } },
    },
  })
  if (!conversation) return null
  if (conversation.buyerId !== userId && conversation.sellerId !== userId) return null
  if (!conversation.offerId) return null
  if (conversation.reviews.length > 0) return null
  return conversation
}
