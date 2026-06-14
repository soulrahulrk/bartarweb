import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { pusherServer, PUSHER_ENABLED } from "@/lib/pusher-server"

export async function POST(req: Request) {
  if (!PUSHER_ENABLED || !pusherServer) {
    return NextResponse.json({ error: "Realtime not configured" }, { status: 503 })
  }

  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const formData = await req.formData()
  const socketId = String(formData.get("socket_id") ?? "")
  const channelName = String(formData.get("channel_name") ?? "")

  const match = channelName.match(/^private-conversation-(.+)$/)
  if (!match) {
    return NextResponse.json({ error: "Invalid channel" }, { status: 400 })
  }

  const conversation = await prisma.conversation.findUnique({
    where: { id: match[1] },
    select: { buyerId: true, sellerId: true },
  })
  if (
    !conversation ||
    (conversation.buyerId !== session.user.id && conversation.sellerId !== session.user.id)
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const authResponse = pusherServer.authorizeChannel(socketId, channelName)
  return NextResponse.json(authResponse)
}
