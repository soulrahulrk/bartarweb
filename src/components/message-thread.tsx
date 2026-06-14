"use client"

import { useEffect, useRef, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Send } from "lucide-react"
import { toast } from "sonner"
import { sendMessage } from "@/app/messages/actions"
import { getPusherClient } from "@/lib/pusher-client"
import { conversationChannel, NEW_MESSAGE_EVENT } from "@/lib/pusher-server"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

type Message = {
  id: string
  body: string
  createdAt: string
  sender: { id: string; name: string | null; image: string | null }
}

export function MessageThread({
  conversationId,
  currentUserId,
  initialMessages,
}: {
  conversationId: string
  currentUserId: string
  initialMessages: Message[]
}) {
  const router = useRouter()
  const [messages, setMessages] = useState(initialMessages)
  const [text, setText] = useState("")
  const [pending, startTransition] = useTransition()
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages.length])

  useEffect(() => {
    const pusher = getPusherClient()
    if (!pusher) return

    const channel = pusher.subscribe(conversationChannel(conversationId))
    channel.bind(NEW_MESSAGE_EVENT, (msg: Message) => {
      setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]))
    })

    return () => {
      channel.unbind(NEW_MESSAGE_EVENT)
      pusher.unsubscribe(conversationChannel(conversationId))
    }
  }, [conversationId])

  function handleSend() {
    const body = text.trim()
    if (!body) return
    setText("")
    startTransition(async () => {
      const result = await sendMessage(conversationId, body)
      if (result.ok) {
        // Optimistic append; Pusher echo is de-duped by id, and refresh keeps
        // the inbox preview in sync.
        setMessages((prev) => [
          ...prev,
          {
            id: result.id,
            body,
            createdAt: new Date().toISOString(),
            sender: { id: currentUserId, name: null, image: null },
          },
        ])
        router.refresh()
      } else {
        toast.error(result.error)
        setText(body)
      }
    })
  }

  return (
    <div className="flex h-[60vh] flex-col">
      <div className="flex-1 space-y-2 overflow-y-auto p-4">
        {messages.map((m) => {
          const mine = m.sender.id === currentUserId
          return (
            <div key={m.id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
              <div
                className={cn(
                  "max-w-[75%] rounded-2xl px-3.5 py-2 text-sm",
                  mine ? "bg-primary text-primary-foreground" : "bg-muted"
                )}
              >
                <p className="whitespace-pre-wrap">{m.body}</p>
              </div>
            </div>
          )
        })}
        {messages.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            Say hello and sort out the details of your swap.
          </p>
        ) : null}
        <div ref={bottomRef} />
      </div>

      <div className="flex items-end gap-2 border-t p-3">
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault()
              handleSend()
            }
          }}
          placeholder="Type a message…"
          rows={1}
          className="min-h-10 resize-none"
        />
        <Button onClick={handleSend} disabled={pending || !text.trim()} size="icon">
          <Send className="size-4" />
        </Button>
      </div>
    </div>
  )
}
