"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"

import { updateProfile } from "@/app/settings/actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

const formSchema = z.object({
  name: z.string().trim().min(2, "Name is too short").max(80),
  username: z
    .string()
    .trim()
    .min(3, "Username is too short")
    .max(30, "Username is too long")
    .regex(/^[a-z0-9_]+$/, "Lowercase letters, numbers, and underscores only"),
  phone: z
    .string()
    .trim()
    .refine((v) => v === "" || /^[6-9]\d{9}$/.test(v), "Enter a valid 10-digit Indian mobile number"),
  city: z.string().trim().max(80),
  state: z.string().trim().max(80),
  bio: z.string().trim().max(500),
})

type FormValues = z.infer<typeof formSchema>

type Props = {
  initial: {
    name: string
    username: string
    phone: string
    city: string
    state: string
    bio: string
  }
}

const fieldError = "text-sm text-destructive"

export function ProfileForm({ initial }: Props) {
  const router = useRouter()
  const [submitting, setSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: initial,
  })

  async function onSubmit(values: FormValues) {
    setSubmitting(true)
    const result = await updateProfile({
      name: values.name,
      username: values.username,
      phone: values.phone || null,
      city: values.city || null,
      state: values.state || null,
      bio: values.bio || null,
    })

    if (result.ok) {
      toast.success("Profile updated")
      router.refresh()
    } else {
      toast.error(result.error)
    }
    setSubmitting(false)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-1.5">
        <Label htmlFor="name">Name</Label>
        <Input id="name" {...register("name")} />
        {errors.name ? <p className={fieldError}>{errors.name.message}</p> : null}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="username">Username</Label>
        <div className="flex items-center gap-1">
          <span className="text-sm text-muted-foreground">barter.app/u/</span>
          <Input id="username" {...register("username")} />
        </div>
        {errors.username ? <p className={fieldError}>{errors.username.message}</p> : null}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="phone">Phone</Label>
        <Input id="phone" inputMode="numeric" placeholder="98765 43210" {...register("phone")} />
        <p className="text-xs text-muted-foreground">
          Only shared with someone after you accept their offer.
        </p>
        {errors.phone ? <p className={fieldError}>{errors.phone.message}</p> : null}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="city">City</Label>
          <Input id="city" {...register("city")} />
          {errors.city ? <p className={fieldError}>{errors.city.message}</p> : null}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="state">State</Label>
          <Input id="state" {...register("state")} />
          {errors.state ? <p className={fieldError}>{errors.state.message}</p> : null}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="bio">Bio</Label>
        <Textarea id="bio" rows={3} placeholder="Tell others a bit about yourself" {...register("bio")} />
        {errors.bio ? <p className={fieldError}>{errors.bio.message}</p> : null}
      </div>

      <Button type="submit" disabled={submitting}>
        {submitting ? <Loader2 className="size-4 animate-spin" /> : null}
        Save changes
      </Button>
    </form>
  )
}
