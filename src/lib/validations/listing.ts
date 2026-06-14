import { z } from "zod"

export const CONDITIONS = ["NEW", "LIKE_NEW", "GOOD", "FAIR"] as const

export const CONDITION_LABELS: Record<(typeof CONDITIONS)[number], string> = {
  NEW: "New",
  LIKE_NEW: "Like new",
  GOOD: "Good",
  FAIR: "Fair",
}

export const listingInputSchema = z.object({
  title: z.string().trim().min(3, "Title is too short").max(100),
  description: z.string().trim().min(10, "Add a few more details").max(5000),
  categoryId: z.string().min(1, "Pick a category"),
  condition: z.enum(CONDITIONS),
  estimatedValueInr: z
    .number()
    .int()
    .min(0)
    .max(100_000_000)
    .optional()
    .nullable(),
  acceptsCash: z.boolean().default(true),
  acceptsSwap: z.boolean().default(true),
  city: z.string().trim().max(80).optional().nullable(),
  state: z.string().trim().max(80).optional().nullable(),
  images: z.array(z.string().url()).max(8, "Up to 8 images").default([]),
})

export type ListingInput = z.infer<typeof listingInputSchema>

// Coerce a raw FormData-ish object (strings) into typed input before validating.
export function parseListingForm(raw: {
  title?: unknown
  description?: unknown
  categoryId?: unknown
  condition?: unknown
  estimatedValueInr?: unknown
  acceptsCash?: unknown
  acceptsSwap?: unknown
  city?: unknown
  state?: unknown
  images?: unknown
}) {
  const estimated =
    raw.estimatedValueInr === "" ||
    raw.estimatedValueInr === undefined ||
    raw.estimatedValueInr === null
      ? null
      : Number(raw.estimatedValueInr)

  return listingInputSchema.safeParse({
    title: raw.title,
    description: raw.description,
    categoryId: raw.categoryId,
    condition: raw.condition,
    estimatedValueInr: estimated,
    acceptsCash: raw.acceptsCash === undefined ? true : Boolean(raw.acceptsCash),
    acceptsSwap: raw.acceptsSwap === undefined ? true : Boolean(raw.acceptsSwap),
    city: raw.city || null,
    state: raw.state || null,
    images: Array.isArray(raw.images) ? raw.images : [],
  })
}

// ---- Search / filter params ----

export const searchParamsSchema = z.object({
  q: z.string().trim().optional(),
  category: z.string().trim().optional(),
  city: z.string().trim().optional(),
  condition: z.enum(CONDITIONS).optional(),
  swap: z.enum(["cash", "swap"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
})

export type ListingSearchParams = z.infer<typeof searchParamsSchema>
