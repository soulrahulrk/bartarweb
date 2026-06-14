"use client"

import { useState, useTransition } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Pencil, CheckCircle2, Clock, Trash2, RotateCcw } from "lucide-react"
import { toast } from "sonner"
import { setListingStatus, deleteListing } from "@/app/listings/actions"
import { Button } from "@/components/ui/button"

type Status = "ACTIVE" | "RESERVED" | "TRADED" | "REMOVED"

export function ListingOwnerActions({
  id,
  status,
}: {
  id: string
  status: Status
}) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [busy, setBusy] = useState<string | null>(null)

  function run(label: string, fn: () => Promise<{ ok: boolean; error?: string }>) {
    setBusy(label)
    startTransition(async () => {
      const res = await fn()
      setBusy(null)
      if (res.ok) {
        toast.success(label)
        router.refresh()
      } else {
        toast.error(res.error ?? "Something went wrong")
      }
    })
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button asChild variant="outline" size="sm">
        <Link href={`/listings/${id}/edit`}>
          <Pencil className="size-4" /> Edit
        </Link>
      </Button>

      {status === "ACTIVE" ? (
        <Button
          variant="outline"
          size="sm"
          disabled={pending}
          onClick={() => run("Marked as reserved", () => setListingStatus(id, "RESERVED"))}
        >
          <Clock className="size-4" /> {busy === "Marked as reserved" ? "…" : "Reserve"}
        </Button>
      ) : null}

      {status !== "TRADED" ? (
        <Button
          variant="outline"
          size="sm"
          disabled={pending}
          onClick={() => run("Marked as traded", () => setListingStatus(id, "TRADED"))}
        >
          <CheckCircle2 className="size-4" /> Mark traded
        </Button>
      ) : (
        <Button
          variant="outline"
          size="sm"
          disabled={pending}
          onClick={() => run("Re-listed", () => setListingStatus(id, "ACTIVE"))}
        >
          <RotateCcw className="size-4" /> Re-list
        </Button>
      )}

      <Button
        variant="ghost"
        size="sm"
        className="text-destructive hover:text-destructive"
        disabled={pending}
        onClick={() => run("Listing removed", () => deleteListing(id))}
      >
        <Trash2 className="size-4" /> Remove
      </Button>
    </div>
  )
}
