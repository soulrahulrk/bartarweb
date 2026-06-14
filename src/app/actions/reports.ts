"use server"

import { prisma } from "@/lib/prisma"
import { requireUser } from "@/lib/auth-helpers"
import { reportInputSchema, type ReportInput } from "@/lib/validations/report"

export type ActionResult = { ok: true } | { ok: false; error: string }

export async function createReport(input: ReportInput): Promise<ActionResult> {
  const user = await requireUser()

  const parsed = reportInputSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid report" }
  }
  const data = parsed.data

  if (data.listingId) {
    const listing = await prisma.listing.findUnique({ where: { id: data.listingId }, select: { id: true } })
    if (!listing) return { ok: false, error: "Listing not found" }
  }
  if (data.reportedUserId) {
    if (data.reportedUserId === user.id) return { ok: false, error: "You can't report yourself" }
    const target = await prisma.user.findUnique({ where: { id: data.reportedUserId }, select: { id: true } })
    if (!target) return { ok: false, error: "User not found" }
  }

  await prisma.report.create({
    data: {
      reporterId: user.id,
      listingId: data.listingId || null,
      reportedUserId: data.reportedUserId || null,
      reason: data.reason,
      details: data.details || null,
    },
  })

  return { ok: true }
}
