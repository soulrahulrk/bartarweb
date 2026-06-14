import { prisma } from "@/lib/prisma"

const participantSelect = {
  id: true,
  name: true,
  username: true,
  image: true,
  phone: true,
} as const

export async function getConversationsForUser(userId: string) {
  return prisma.conversation.findMany({
    where: { OR: [{ buyerId: userId }, { sellerId: userId }] },
    include: {
      listing: {
        select: {
          id: true,
          title: true,
          status: true,
          images: { select: { url: true }, orderBy: { sortOrder: "asc" }, take: 1 },
        },
      },
      buyer: { select: participantSelect },
      seller: { select: participantSelect },
      messages: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
    orderBy: { updatedAt: "desc" },
  })
}

export async function getConversationForUser(conversationId: string, userId: string) {
  const conversation = await prisma.conversation.findUnique({
    where: { id: conversationId },
    include: {
      listing: {
        select: {
          id: true,
          title: true,
          status: true,
          images: { select: { url: true }, orderBy: { sortOrder: "asc" }, take: 1 },
        },
      },
      buyer: { select: participantSelect },
      seller: { select: participantSelect },
      offer: { select: { status: true } },
      messages: {
        orderBy: { createdAt: "asc" },
        include: { sender: { select: { id: true, name: true, image: true } } },
      },
    },
  })

  if (!conversation) return null
  if (conversation.buyerId !== userId && conversation.sellerId !== userId) return null

  return conversation
}

export type ConversationListItem = Awaited<ReturnType<typeof getConversationsForUser>>[number]
export type ConversationDetail = NonNullable<Awaited<ReturnType<typeof getConversationForUser>>>

export async function markConversationRead(conversationId: string, userId: string) {
  await prisma.message.updateMany({
    where: { conversationId, senderId: { not: userId }, readAt: null },
    data: { readAt: new Date() },
  })
}

export async function getUnreadMessageCount(userId: string) {
  return prisma.message.count({
    where: {
      readAt: null,
      senderId: { not: userId },
      conversation: { OR: [{ buyerId: userId }, { sellerId: userId }] },
    },
  })
}
