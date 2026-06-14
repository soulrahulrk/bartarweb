"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/prisma"
import { requireUser } from "@/lib/auth-helpers"
import { profileInputSchema, type ProfileInput } from "@/lib/validations/profile"

export type ActionResult = { ok: true } | { ok: false; error: string }

export async function updateProfile(input: ProfileInput): Promise<ActionResult> {
  const user = await requireUser()

  const parsed = profileInputSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" }
  }
  const data = parsed.data

  const usernameTaken = await prisma.user.findFirst({
    where: { username: data.username, NOT: { id: user.id } },
    select: { id: true },
  })
  if (usernameTaken) {
    return { ok: false, error: "That username is already taken" }
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      name: data.name,
      username: data.username,
      phone: data.phone || null,
      city: data.city || null,
      state: data.state || null,
      bio: data.bio || null,
    },
  })

  revalidatePath("/settings")
  if (data.username) revalidatePath(`/u/${data.username}`)
  return { ok: true }
}
