"use client"

import { useRouter } from "next/navigation"
import { HandCoins } from "lucide-react"
import { Button } from "@/components/ui/button"

// Shown to signed-out visitors — routes to sign-in, then back to the listing.
export function MakeOfferButton({ listingId }: { listingId: string }) {
  const router = useRouter()

  return (
    <Button
      size="lg"
      className="w-full"
      onClick={() => router.push(`/auth/signin?callbackUrl=/listings/${listingId}`)}
    >
      <HandCoins className="size-4" /> Make an offer
    </Button>
  )
}
