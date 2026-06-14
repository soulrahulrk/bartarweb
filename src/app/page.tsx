import Link from "next/link"
import { ArrowRight, Repeat2, HandCoins, MessagesSquare } from "lucide-react"
import { CATEGORIES } from "@/lib/categories"
import { CategoryIcon } from "@/components/category-icon"
import { ListingGrid } from "@/components/listing-grid"
import { getRecentListings } from "@/lib/listings"
import type { ListingCardData } from "@/lib/listings"
import { Button } from "@/components/ui/button"

export default async function Home() {
  // Resilient: the landing page renders even before a database is connected.
  let recent: ListingCardData[] = []
  try {
    recent = await getRecentListings(8)
  } catch {
    recent = []
  }

  return (
    <div className="mx-auto max-w-7xl px-4">
      {/* Hero */}
      <section className="flex flex-col items-center gap-6 py-16 text-center sm:py-24">
        <span className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm text-muted-foreground">
          <Repeat2 className="size-4 text-primary" /> Barter, don&apos;t just buy
        </span>
        <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-6xl">
          Swap anything with people near you
        </h1>
        <p className="max-w-2xl text-lg text-muted-foreground">
          List what you no longer need. Get offers — an item, cash, or both.
          Accept the one you like and arrange the trade over chat.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button asChild size="lg">
            <Link href="/listings/new">
              Post an item <ArrowRight className="size-4" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/search">Browse listings</Link>
          </Button>
        </div>
      </section>

      {/* How it works */}
      <section className="grid gap-6 pb-16 sm:grid-cols-3">
        {[
          {
            icon: Repeat2,
            title: "List your item",
            body: "Add photos, a description and whether you want cash, a swap, or both.",
          },
          {
            icon: HandCoins,
            title: "Get offers",
            body: "People offer their items, money, or a mix. You review every offer.",
          },
          {
            icon: MessagesSquare,
            title: "Chat & trade",
            body: "Accept an offer, chat in-app to sort out details, and make the swap.",
          },
        ].map(({ icon: Icon, title, body }) => (
          <div key={title} className="rounded-xl border p-6">
            <Icon className="size-7 text-primary" />
            <h3 className="mt-4 font-semibold">{title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{body}</p>
          </div>
        ))}
      </section>

      {/* Fresh listings */}
      {recent.length > 0 ? (
        <section className="pb-16">
          <div className="mb-6 flex items-end justify-between">
            <h2 className="text-2xl font-semibold">Fresh listings</h2>
            <Link
              href="/search"
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              See all
            </Link>
          </div>
          <ListingGrid listings={recent} />
        </section>
      ) : null}

      {/* Categories */}
      <section className="pb-20">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="text-2xl font-semibold">Browse by category</h2>
          <Link
            href="/search"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            See all
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {CATEGORIES.map((c) => (
            <Link
              key={c.slug}
              href={`/search?category=${c.slug}`}
              className="flex flex-col items-center gap-2 rounded-xl border p-4 text-center transition-colors hover:border-primary hover:bg-accent"
            >
              <CategoryIcon name={c.icon} className="size-6 text-primary" />
              <span className="text-sm font-medium">{c.name}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
