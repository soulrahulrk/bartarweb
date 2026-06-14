"use client"

import { useTransition } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Check, X, Undo2 } from "lucide-react"
import { acceptOffer, rejectOffer, withdrawOffer } from "@/app/offers/actions"
import { Button } from "@/components/ui/button"
import type { OfferWithRelations } from "@/lib/offers"

export function OfferActions({
  offer,
  perspective,
}: {
  offer: OfferWithRelations
  perspective: "received" | "sent"
}) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  if (offer.status !== "PENDING") return null

  function run(fn: () => Promise<{ ok: boolean; error?: string }>, success: string) {
    startTransition(async () => {
      const res = await fn()
      if (res.ok) {
        toast.success(success)
        router.refresh()
      } else {
        toast.error(res.error ?? "Something went wrong")
      }
    })
  }

  if (perspective === "received") {
    return (
      <>
        <Button
          size="sm"
          disabled={pending}
          onClick={() => run(() => acceptOffer(offer.id), "Offer accepted")}
        >
          <Check className="size-4" /> Accept
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={pending}
          onClick={() => run(() => rejectOffer(offer.id), "Offer rejected")}
        >
          <X className="size-4" /> Reject
        </Button>
      </>
    )
  }

  return (
    <Button
      size="sm"
      variant="outline"
      disabled={pending}
      onClick={() => run(() => withdrawOffer(offer.id), "Offer withdrawn")}
    >
      <Undo2 className="size-4" /> Withdraw
    </Button>
  )
}
