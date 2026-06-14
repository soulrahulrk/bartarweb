import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { getListings } from "@/lib/listings"
import { searchParamsSchema } from "@/lib/validations/listing"
import { CATEGORIES } from "@/lib/categories"
import { ListingGrid } from "@/components/listing-grid"
import { SearchFilters } from "@/components/search-filters"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = { title: "Browse listings" }

type SearchParams = Promise<Record<string, string | string[] | undefined>>

function buildPageHref(
  current: Record<string, string | string[] | undefined>,
  page: number
) {
  const next = new URLSearchParams()
  for (const [key, value] of Object.entries(current)) {
    if (typeof value === "string" && key !== "page") next.set(key, value)
  }
  next.set("page", String(page))
  return `/search?${next.toString()}`
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const raw = await searchParams
  const parsed = searchParamsSchema.safeParse(raw)
  const filters = parsed.success ? parsed.data : { page: 1 }

  const { items, total, page, pageCount } = await getListings(filters)

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 space-y-4">
        <div className="flex items-baseline justify-between gap-3">
          <h1 className="text-2xl font-semibold">
            {raw.q ? `Results for “${raw.q}”` : "Browse listings"}
          </h1>
          <span className="text-sm text-muted-foreground">
            {total} {total === 1 ? "item" : "items"}
          </span>
        </div>
        <Suspense fallback={null}>
          <SearchFilters categories={CATEGORIES.map((c) => ({ name: c.name, slug: c.slug }))} />
        </Suspense>
      </div>

      <ListingGrid
        listings={items}
        emptyMessage="No items match your filters. Try clearing some."
      />

      {pageCount > 1 ? (
        <div className="mt-8 flex items-center justify-center gap-3">
          <Button asChild variant="outline" size="sm" disabled={page <= 1}>
            <Link href={buildPageHref(raw, Math.max(1, page - 1))} aria-disabled={page <= 1}>
              <ChevronLeft className="size-4" /> Prev
            </Link>
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {page} of {pageCount}
          </span>
          <Button asChild variant="outline" size="sm" disabled={page >= pageCount}>
            <Link
              href={buildPageHref(raw, Math.min(pageCount, page + 1))}
              aria-disabled={page >= pageCount}
            >
              Next <ChevronRight className="size-4" />
            </Link>
          </Button>
        </div>
      ) : null}
    </div>
  )
}
