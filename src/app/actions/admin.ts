"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/prisma"
import { requireAdmin } from "@/lib/auth-helpers"

export type ActionResult = { ok: true } | { ok: false; error: string }

export async function setReportStatus(
  reportId: string,
  status: "RESOLVED" | "DISMISSED"
): Promise<ActionResult> {
  await requireAdmin()

  await prisma.report.update({
    where: { id: reportId },
    data: { status },
  })

  revalidatePath("/admin/reports")
  return { ok: true }
}
