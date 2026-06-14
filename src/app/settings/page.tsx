import type { Metadata } from "next"
import { requireUser } from "@/lib/auth-helpers"
import { prisma } from "@/lib/prisma"
import { ProfileForm } from "@/components/profile-form"

export const metadata: Metadata = { title: "Settings" }

export default async function SettingsPage() {
  const sessionUser = await requireUser()
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: sessionUser.id },
    select: { name: true, username: true, phone: true, city: true, state: true, bio: true },
  })

  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <h1 className="mb-1 text-2xl font-semibold">Settings</h1>
      <p className="mb-6 text-muted-foreground">
        Update your profile and contact details.
      </p>
      <ProfileForm
        initial={{
          name: user.name ?? "",
          username: user.username ?? "",
          phone: user.phone ?? "",
          city: user.city ?? "",
          state: user.state ?? "",
          bio: user.bio ?? "",
        }}
      />
    </div>
  )
}
