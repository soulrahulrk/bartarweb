import { z } from "zod"

export const REPORT_REASONS = ["SPAM", "SCAM", "PROHIBITED_ITEM", "INAPPROPRIATE", "OTHER"] as const

export const REPORT_REASON_LABELS: Record<(typeof REPORT_REASONS)[number], string> = {
  SPAM: "Spam or scam",
  SCAM: "Suspected fraud",
  PROHIBITED_ITEM: "Prohibited item",
  INAPPROPRIATE: "Inappropriate content",
  OTHER: "Other",
}

export const reportInputSchema = z
  .object({
    listingId: z.string().min(1).optional().nullable(),
    reportedUserId: z.string().min(1).optional().nullable(),
    reason: z.enum(REPORT_REASONS),
    details: z.string().trim().max(1000).optional().nullable(),
  })
  .refine((d) => !!d.listingId || !!d.reportedUserId, {
    message: "Missing report target",
    path: ["listingId"],
  })

export type ReportInput = z.infer<typeof reportInputSchema>
