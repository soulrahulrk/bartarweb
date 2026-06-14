"use client"

import { useState } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { HandCoins, ImageOff, Loader2 } from "lucide-react"
import { createOffer } from "@/app/offers/actions"
import type { OFFER_TYPES } from "@/lib/validations/offer"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"

type OfferType = (typeof OFFER_TYPES)[number]

type MyListing = {
  id: string
  title: string
  images: { url: string }[]
}

type Props = {
  listingId: string
  acceptsCash: boolean
  acceptsSwap: boolean
  myListings: MyListing[]
}

export function MakeOfferDialog({ listingId, acceptsCash, acceptsSwap, myListings }: Props) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const defaultType: OfferType = acceptsSwap ? "ITEM" : "CASH"
  const [type, setType] = useState<OfferType>(defaultType)
  const [cashAmount, setCashAmount] = useState("")
  const [selectedListingIds, setSelectedListingIds] = useState<string[]>([])
  const [freeText, setFreeText] = useState("")
  const [message, setMessage] = useState("")

  const showCash = type === "CASH" || type === "MIXED"
  const showItems = type === "ITEM" || type === "MIXED"

  function toggleListing(id: string) {
    setSelectedListingIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  function reset() {
    setType(defaultType)
    setCashAmount("")
    setSelectedListingIds([])
    setFreeText("")
    setMessage("")
  }

  async function handleSubmit() {
    const cashAmountInr = cashAmount ? Number(cashAmount) : null
    const items = [
      ...selectedListingIds.map((id) => ({ sourceListingId: id })),
      ...(freeText.trim() ? [{ title: freeText.trim() }] : []),
    ]

    if (showCash && (!cashAmountInr || cashAmountInr <= 0)) {
      toast.error("Enter a cash amount")
      return
    }
    if (showItems && items.length === 0) {
      toast.error("Pick at least one item or describe what you're offering")
      return
    }

    setSubmitting(true)
    const result = await createOffer({
      listingId,
      type,
      cashAmountInr: showCash ? cashAmountInr : null,
      message: message.trim() || null,
      items: showItems ? items : [],
    })
    setSubmitting(false)

    if (result.ok) {
      toast.success("Offer sent!")
      setOpen(false)
      reset()
      router.refresh()
    } else {
      toast.error(result.error)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o)
        if (!o) reset()
      }}
    >
      <DialogTrigger asChild>
        <Button size="lg" className="w-full">
          <HandCoins className="size-4" /> Make an offer
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Make an offer</DialogTitle>
          <DialogDescription>
            Offer an item of yours, cash, or both — the owner will review it.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          {acceptsCash && acceptsSwap ? (
            <div className="space-y-2">
              <Label>What are you offering?</Label>
              <RadioGroup
                value={type}
                onValueChange={(v) => setType(v as OfferType)}
                className="flex gap-4"
              >
                <label className="flex items-center gap-2 text-sm">
                  <RadioGroupItem value="ITEM" /> An item
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <RadioGroupItem value="CASH" /> Cash
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <RadioGroupItem value="MIXED" /> Both
                </label>
              </RadioGroup>
            </div>
          ) : null}

          {showCash ? (
            <div className="space-y-1.5">
              <Label htmlFor="cashAmount">Cash amount (₹)</Label>
              <Input
                id="cashAmount"
                inputMode="numeric"
                placeholder="e.g. 1000"
                value={cashAmount}
                onChange={(e) => setCashAmount(e.target.value.replace(/[^\d]/g, ""))}
              />
            </div>
          ) : null}

          {showItems ? (
            <div className="space-y-2">
              <Label>Pick from your listings</Label>
              {myListings.length > 0 ? (
                <ScrollArea className="h-40 rounded-md border">
                  <div className="space-y-1 p-2">
                    {myListings.map((l) => {
                      const checked = selectedListingIds.includes(l.id)
                      const cover = l.images[0]?.url
                      return (
                        <label
                          key={l.id}
                          className={cn(
                            "flex cursor-pointer items-center gap-2 rounded-md p-1.5 hover:bg-accent",
                            checked && "bg-accent"
                          )}
                        >
                          <Checkbox checked={checked} onCheckedChange={() => toggleListing(l.id)} />
                          <div className="relative size-8 shrink-0 overflow-hidden rounded bg-muted">
                            {cover ? (
                              <Image src={cover} alt={l.title} fill className="object-cover" />
                            ) : (
                              <ImageOff className="m-auto mt-2 size-4 text-muted-foreground" />
                            )}
                          </div>
                          <span className="line-clamp-1 text-sm">{l.title}</span>
                        </label>
                      )
                    })}
                  </div>
                </ScrollArea>
              ) : (
                <p className="text-sm text-muted-foreground">
                  You don&apos;t have any active listings to offer yet.
                </p>
              )}
              <div className="space-y-1.5">
                <Label htmlFor="freeText">Or describe another item</Label>
                <Input
                  id="freeText"
                  placeholder="e.g. Bluetooth headphones, barely used"
                  value={freeText}
                  onChange={(e) => setFreeText(e.target.value)}
                />
              </div>
            </div>
          ) : null}

          <div className="space-y-1.5">
            <Label htmlFor="message">Message (optional)</Label>
            <Textarea
              id="message"
              rows={3}
              placeholder="Add any details about your offer…"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)} disabled={submitting}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={submitting}>
            {submitting ? <Loader2 className="size-4 animate-spin" /> : null}
            Send offer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
