"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { X } from "lucide-react"
import { CONDITIONS, CONDITION_LABELS } from "@/lib/validations/listing"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const ALL = "all"

export function SearchFilters({
  categories,
}: {
  categories: { name: string; slug: string }[]
}) {
  const router = useRouter()
  const params = useSearchParams()

  const category = params.get("category") ?? ALL
  const condition = params.get("condition") ?? ALL
  const swap = params.get("swap") ?? ALL

  function update(key: string, value: string) {
    const next = new URLSearchParams(params.toString())
    if (value === ALL || value === "") next.delete(key)
    else next.set(key, value)
    next.delete("page")
    router.push(`/search?${next.toString()}`)
  }

  const hasFilters =
    params.has("category") ||
    params.has("condition") ||
    params.has("swap") ||
    params.has("q") ||
    params.has("city")

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Select value={category} onValueChange={(v) => update("category", v)}>
        <SelectTrigger className="w-[160px]" size="sm">
          <SelectValue placeholder="Category" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>All categories</SelectItem>
          {categories.map((c) => (
            <SelectItem key={c.slug} value={c.slug}>
              {c.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={condition} onValueChange={(v) => update("condition", v)}>
        <SelectTrigger className="w-[140px]" size="sm">
          <SelectValue placeholder="Condition" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>Any condition</SelectItem>
          {CONDITIONS.map((c) => (
            <SelectItem key={c} value={c}>
              {CONDITION_LABELS[c]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={swap} onValueChange={(v) => update("swap", v)}>
        <SelectTrigger className="w-[140px]" size="sm">
          <SelectValue placeholder="Accepts" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>Cash or swap</SelectItem>
          <SelectItem value="swap">Open to swaps</SelectItem>
          <SelectItem value="cash">Accepts cash</SelectItem>
        </SelectContent>
      </Select>

      {hasFilters ? (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push("/search")}
          className="text-muted-foreground"
        >
          <X className="size-4" /> Clear
        </Button>
      ) : null}
    </div>
  )
}
