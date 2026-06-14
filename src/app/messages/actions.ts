"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/prisma"
import { requireUser } from "@/lib/auth-helpers"
import { markConversationRead } from "@/lib/conversations"
import { pusherServer, conversationChannel, NEW_MESSAGE_EVENT } from "@/lib/pusher-server"

export type ActionResult =
  | { ok: true; id: string }
  | { ok: false; error: string }

export async function sendMessage(conversationId: string, body: string): Promise<ActionResult> {
  const user = await requireUser()

  const text = body.trim()
  if (!text) return { ok: false, error: "Message can't be empty" }
  if (text.length > 4000) return { ok: false, error: "Message is too long" }

  const conversation = await prisma.conversation.findUnique({
    where: { id: conversationId },
    select: { id: true, buyerId: true, sellerId: true },
  })
  if (!conversation) return { ok: false, error: "Conversation not found" }
  if (conversation.buyerId !== user.id && conversation.sellerId !== user.id) {
    return { ok: false, error: "You're not part of this conversation" }
  }

  const recipientId = conversation.buyerId === user.id ? conversation.sellerId : conversation.buyerId

  const message = await prisma.$transaction(async (tx) => {
    const created = await tx.message.create({
      data: { conversationId, senderId: user.id, body: text },
      include: { sender: { select: { id: true, name: true, image: true } } },
    })
    await tx.conversation.update({
      where: { id: conversationId },
      data: { updatedAt: new Date() },
    })
    await tx.notification.create({
      data: {
        userId: recipientId,
        type: "NEW_MESSAGE",
        payload: { conversationId },
      },
    })
    return created
  })

  if (pusherServer) {
    await pusherServer.trigger(conversationChannel(conversationId), NEW_MESSAGE_EVENT, {
      id: message.id,
      body: message.body,
      createdAt: message.createdAt.toISOString(),
      sender: message.sender,
    })
  }

  revalidatePath(`/messages/${conversationId}`)
  revalidatePath("/messages")
  return { ok: true, id: message.id }
}

export async function markRead(conversationId: string) {
  const user = await requireUser()
  await markConversationRead(conversationId, user.id)
  revalidatePath("/messages")
}
