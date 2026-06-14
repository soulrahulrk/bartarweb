import Link from "next/link"

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-6 text-sm text-muted-foreground sm:flex-row">
        <p>© {new Date().getFullYear()} Barter — swap anything.</p>
        <nav className="flex items-center gap-4">
          <Link href="/search" className="hover:text-foreground">
            Browse
          </Link>
          <Link href="/listings/new" className="hover:text-foreground">
            Post an item
          </Link>
          <Link href="/about" className="hover:text-foreground">
            How it works
          </Link>
        </nav>
      </div>
    </footer>
  )
}
