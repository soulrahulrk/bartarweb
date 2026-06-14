import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { MapPin, Tag, CheckCircle2, Clock } from "lucide-react"
import { getListingById, getMyActiveListingsForOffer } from "@/lib/listings"
import { getSession } from "@/lib/auth-helpers"
import { prisma } from "@/lib/prisma"
import { FavoriteButton } from "@/components/favorite-button"
import { ReportDialog } from "@/components/report-dialog"
import { formatInr, timeAgo } from "@/lib/format"
import { CONDITION_LABELS } from "@/lib/validations/listing"
import { ListingGallery } from "@/components/listing-gallery"
import { ListingOwnerActions } from "@/components/listing-owner-actions"
import { MakeOfferDialog } from "@/components/make-offer-dialog"
import { MakeOfferButton } from "@/components/make-offer-button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"

type PageParams = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: PageParams): Promise<Metadata> {
  const { id } = await params
  const listing = await getListingById(id)
  return { title: listing?.title ?? "Listing" }
}

export default async function ListingPage({ params }: PageParams) {
  const { id } = await params
  const listing = await getListingById(id)
  if (!listing || listing.status === "REMOVED") notFound()

  const session = await getSession()
  const isOwner = session?.user?.id === listing.userId
  const price = formatInr(listing.estimatedValueInr)
  const seller = listing.user

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="grid gap-8 lg:grid-cols-2">
        <ListingGallery images={listing.images} title={listing.title} />

        <div className="space-y-5">
          {listing.status !== "ACTIVE" ? (
            <Badge variant={listing.status === "TRADED" ? "default" : "secondary"}>
              {listing.status === "TRADED" ? (
                <CheckCircle2 className="size-3.5" />
              ) : (
                <Clock className="size-3.5" />
              )}
              {listing.status === "TRADED" ? "Traded" : "Reserved"}
            </Badge>
          ) : null}

          <div>
            <p className="text-2xl font-bold">{price ?? "Open to offers"}</p>
            <h1 className="mt-1 text-xl font-semibold">{listing.title}</h1>
          </div>

          <div className="flex flex-wrap gap-2">
            <Badge variant="outline">
              <Tag className="size-3.5" /> {listing.category.name}
            </Badge>
            <Badge variant="outline">{CONDITION_LABELS[listing.condition]}</Badge>
            {listing.acceptsSwap ? <Badge variant="secondary">Open to swaps</Badge> : null}
            {listing.acceptsCash ? <Badge variant="secondary">Accepts cash</Badge> : null}
          </div>

          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            {listing.city ? (
              <span className="flex items-center gap-1">
                <MapPin className="size-4" />
                {[listing.city, listing.state].filter(Boolean).join(", ")}
              </span>
            ) : null}
            <span>Posted {timeAgo(listing.createdAt)}</span>
          </div>

          <Separator />

          {isOwner ? (
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">This is your listing.</p>
              <ListingOwnerActions id={listing.id} status={listing.status} />
            </div>
          ) : listing.status === "ACTIVE" ? (
            session?.user ? (
              <MakeOfferDialog
                listingId={listing.id}
                acceptsCash={listing.acceptsCash}
                acceptsSwap={listing.acceptsSwap}
                myListings={await getMyActiveListingsForOffer(session.user.id)}
              />
            ) : (
              <MakeOfferButton listingId={listing.id} />
            )
          ) : (
            <p className="text-sm text-muted-foreground">
              This item is no longer available for offers.
            </p>
          )}

          {!isOwner ? (
            <FavoriteButton
              listingId={listing.id}
              signedIn={!!session?.user}
              initialFavorited={
                session?.user
                  ? (await prisma.favorite.findUnique({
                      where: { userId_listingId: { userId: session.user.id, listingId: listing.id } },
                      select: { id: true },
                    })) !== null
                  : false
              }
            />
          ) : null}

          {/* Seller card */}
          <Link
            href={seller.username ? `/u/${seller.username}` : "#"}
            className="flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-accent"
          >
            <Avatar>
              {seller.image ? <AvatarImage src={seller.image} alt={seller.name ?? ""} /> : null}
              <AvatarFallback>
                {(seller.name ?? "U").slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="text-sm">
              <p className="font-medium">{seller.name ?? "Member"}</p>
              <p className="text-muted-foreground">
                Member since {seller.createdAt.getFullYear()}
              </p>
            </div>
          </Link>

          {!isOwner && session?.user ? (
            <div className="flex justify-end">
              <ReportDialog listingId={listing.id} />
            </div>
          ) : null}
        </div>
      </div>

      <div className="mt-8 max-w-3xl">
        <h2 className="mb-2 font-semibold">Description</h2>
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
          {listing.description}
        </p>
      </div>
    </div>
  )
}
