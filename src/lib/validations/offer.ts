import { z } from "zod"

export const OFFER_TYPES = ["CASH", "ITEM", "MIXED"] as const
export const OFFER_STATUSES = ["PENDING", "ACCEPTED", "REJECTED", "WITHDRAWN"] as const

// One item the offerer is putting up — either one of their own existing
// listings, or a free-form described item with an optional photo.
export const offerItemSchema = z
  .object({
    sourceListingId: z.string().optional().nullable(),
    title: z.string().trim().max(100).optional().nullable(),
    description: z.string().trim().max(2000).optional().nullable(),
    imageUrl: z.string().url().optional().nullable(),
  })
  .refine((v) => !!v.sourceListingId || !!(v.title && v.title.length > 0), {
    message: "Pick one of your listings or describe an item",
    path: ["title"],
  })

export const createOfferSchema = z
  .object({
    listingId: z.string().min(1),
    type: z.enum(OFFER_TYPES),
    cashAmountInr: z.number().int().min(1).max(100_000_000).optional().nullable(),
    message: z.string().trim().max(2000).optional().nullable(),
    items: z.array(offerItemSchema).max(5).default([]),
  })
  .refine(
    (v) => {
      if (v.type === "CASH") return !!v.cashAmountInr
      if (v.type === "ITEM") return v.items.length > 0
      return !!v.cashAmountInr && v.items.length > 0
    },
    {
      message: "Add the cash amount and/or at least one item for your offer type",
      path: ["type"],
    }
  )

export type CreateOfferInput = z.infer<typeof createOfferSchema>
