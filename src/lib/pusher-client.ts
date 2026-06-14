import PusherClient from "pusher-js"

export const PUSHER_CLIENT_ENABLED = !!(
  process.env.NEXT_PUBLIC_PUSHER_KEY && process.env.NEXT_PUBLIC_PUSHER_CLUSTER
)

let client: PusherClient | null = null

export function getPusherClient() {
  if (!PUSHER_CLIENT_ENABLED) return null
  if (!client) {
    client = new PusherClient(process.env.NEXT_PUBLIC_PUSHER_KEY!, {
      cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
      authEndpoint: "/api/pusher/auth",
    })
  }
  return client
}
