import PusherServer from "pusher"

export const PUSHER_ENABLED = !!(
  process.env.PUSHER_APP_ID &&
  process.env.PUSHER_SECRET &&
  process.env.NEXT_PUBLIC_PUSHER_KEY &&
  process.env.NEXT_PUBLIC_PUSHER_CLUSTER
)

export const pusherServer = PUSHER_ENABLED
  ? new PusherServer({
      appId: process.env.PUSHER_APP_ID!,
      key: process.env.NEXT_PUBLIC_PUSHER_KEY!,
      secret: process.env.PUSHER_SECRET!,
      cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
      useTLS: true,
    })
  : null

export function conversationChannel(conversationId: string) {
  return `private-conversation-${conversationId}`
}

export const NEW_MESSAGE_EVENT = "new-message"
