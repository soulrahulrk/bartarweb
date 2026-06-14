"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"

import { CONDITIONS, CONDITION_LABELS, type ListingInput } from "@/lib/validations/listing"
import { createListing, updateListing } from "@/app/listings/actions"
import { ImageUploader } from "@/components/image-uploader"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const formSchema = z
  .object({
    title: z.string().trim().min(3, "Title is too short").max(100),
    categoryId: z.string().min(1, "Pick a category"),
    condition: z.enum(CONDITIONS),
    description: z.string().trim().min(10, "Add a few more details").max(5000),
    estimatedValue: z
      .string()
      .trim()
      .refine(
        (v) => v === "" || (/^\d+$/.test(v) && Number(v) <= 100_000_000),
        "Enter a valid amount in ₹"
      ),
    acceptsCash: z.boolean(),
    acceptsSwap: z.boolean(),
    city: z.string().trim().max(80),
    state: z.string().trim().max(80),
    images: z.array(z.string().url()).max(8),
  })
  .refine((d) => d.acceptsCash || d.acceptsSwap, {
    message: "Accept cash, swaps, or both",
    path: ["acceptsCash"],
  })

type FormValues = z.infer<typeof formSchema>

type Props = {
  categories: { id: string; name: string }[]
  listingId?: string
  initial?: Partial<FormValues>
}

const fieldError = "text-sm text-destructive"

export function ListingForm({ categories, listingId, initial }: Props) {
  const router = useRouter()
  const [submitting, setSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: initial?.title ?? "",
      categoryId: initial?.categoryId ?? "",
      condition: initial?.condition ?? "GOOD",
      description: initial?.description ?? "",
      estimatedValue: initial?.estimatedValue ?? "",
      acceptsCash: initial?.acceptsCash ?? true,
      acceptsSwap: initial?.acceptsSwap ?? true,
      city: initial?.city ?? "",
      state: initial?.state ?? "",
      images: initial?.images ?? [],
    },
  })

  async function onSubmit(values: FormValues) {
    setSubmitting(true)
    const input: ListingInput = {
      title: values.title,
      description: values.description,
      categoryId: values.categoryId,
      condition: values.condition,
      estimatedValueInr: values.estimatedValue ? Number(values.estimatedValue) : null,
      acceptsCash: values.acceptsCash,
      acceptsSwap: values.acceptsSwap,
      city: values.city || null,
      state: values.state || null,
      images: values.images,
    }

    const result = listingId
      ? await updateListing(listingId, input)
      : await createListing(input)

    if (result.ok) {
      toast.success(listingId ? "Listing updated" : "Listing posted")
      router.push(`/listings/${result.id}`)
      router.refresh()
    } else {
      setSubmitting(false)
      toast.error(result.error)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-1.5">
        <Label htmlFor="title">Title</Label>
        <Input id="title" placeholder="e.g. Acoustic guitar (Yamaha F310)" {...register("title")} />
        {errors.title ? <p className={fieldError}>{errors.title.message}</p> : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label>Category</Label>
          <Controller
            control={control}
            name="categoryId"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Choose a category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {errors.categoryId ? <p className={fieldError}>{errors.categoryId.message}</p> : null}
        </div>

        <div className="space-y-1.5">
          <Label>Condition</Label>
          <Controller
            control={control}
            name="condition"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CONDITIONS.map((c) => (
                    <SelectItem key={c} value={c}>
                      {CONDITION_LABELS[c]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          rows={5}
          placeholder="Describe the item, its age, any flaws, and what you'd like in return."
          {...register("description")}
        />
        {errors.description ? <p className={fieldError}>{errors.description.message}</p> : null}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="estimatedValue">Estimated value (₹) — optional</Label>
        <Input
          id="estimatedValue"
          inputMode="numeric"
          placeholder="e.g. 4000"
          {...register("estimatedValue")}
        />
        <p className="text-xs text-muted-foreground">
          A rough guide price helps people make fair offers.
        </p>
        {errors.estimatedValue ? <p className={fieldError}>{errors.estimatedValue.message}</p> : null}
      </div>

      <div className="space-y-2">
        <Label>What will you accept?</Label>
        <div className="flex gap-6">
          <Controller
            control={control}
            name="acceptsSwap"
            render={({ field }) => (
              <label className="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={field.value}
                  onCheckedChange={(v) => field.onChange(v === true)}
                />
                Item swaps
              </label>
            )}
          />
          <Controller
            control={control}
            name="acceptsCash"
            render={({ field }) => (
              <label className="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={field.value}
                  onCheckedChange={(v) => field.onChange(v === true)}
                />
                Cash
              </label>
            )}
          />
        </div>
        {errors.acceptsCash ? <p className={fieldError}>{errors.acceptsCash.message}</p> : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="city">City</Label>
          <Input id="city" placeholder="e.g. Pune" {...register("city")} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="state">State</Label>
          <Input id="state" placeholder="e.g. Maharashtra" {...register("state")} />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Photos</Label>
        <Controller
          control={control}
          name="images"
          render={({ field }) => (
            <ImageUploader value={field.value} onChange={field.onChange} max={8} />
          )}
        />
      </div>

      <div className="flex gap-3">
        <Button type="submit" disabled={submitting}>
          {submitting ? <Loader2 className="size-4 animate-spin" /> : null}
          {listingId ? "Save changes" : "Post item"}
        </Button>
        <Button type="button" variant="ghost" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
