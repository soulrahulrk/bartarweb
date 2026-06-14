"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Heart } from "lucide-react"
import { toast } from "sonner"
import { toggleFavorite } from "@/app/actions/favorites"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function FavoriteButton({
  listingId,
  initialFavorited,
  signedIn,
}: {
  listingId: string
  initialFavorited: boolean
  signedIn: boolean
}) {
  const router = useRouter()
  const [favorited, setFavorited] = useState(initialFavorited)
  const [pending, startTransition] = useTransition()

  function handleClick() {
    if (!signedIn) {
      router.push(`/auth/signin?callbackUrl=/listings/${listingId}`)
      return
    }
    startTransition(async () => {
      const result = await toggleFavorite(listingId)
      if (result.ok) {
        setFavorited(result.favorited)
      } else {
        toast.error(result.error)
      }
    })
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      className="w-full"
      disabled={pending}
      onClick={handleClick}
    >
      <Heart className={cn("size-4", favorited ? "fill-current text-destructive" : "")} />
      {favorited ? "Saved" : "Save"}
    </Button>
  )
}
