import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { MapPin, Star } from "lucide-react"
import { getUserByUsername } from "@/lib/users"
import { getListingsByUserId } from "@/lib/listings"
import { getReviewsForUser } from "@/lib/reviews"
import { getSession } from "@/lib/auth-helpers"
import { ListingGrid } from "@/components/listing-grid"
import { ReportDialog } from "@/components/report-dialog"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { timeAgo } from "@/lib/format"

type PageParams = { params: Promise<{ username: string }> }

export async function generateMetadata({ params }: PageParams): Promise<Metadata> {
  const { username } = await params
  const user = await getUserByUsername(username)
  return { title: user?.name ?? user?.username ?? "Profile" }
}

export default async function ProfilePage({ params }: PageParams) {
  const { username } = await params
  const user = await getUserByUsername(username)
  if (!user) notFound()

  const [listings, reviews, session] = await Promise.all([
    getListingsByUserId(user.id, { onlyActive: true }),
    getReviewsForUser(user.id),
    getSession(),
  ])

  const isSelf = session?.user?.id === user.id

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8 flex items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <Avatar className="size-16">
            {user.image ? <AvatarImage src={user.image} alt={user.name ?? ""} /> : null}
            <AvatarFallback className="text-lg">
              {(user.name ?? user.username ?? "U").slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-2xl font-semibold">{user.name ?? user.username}</h1>
            <div className="mt-1 flex items-center gap-3 text-sm text-muted-foreground">
              {user.city ? (
                <span className="flex items-center gap-1">
                  <MapPin className="size-4" />
                  {[user.city, user.state].filter(Boolean).join(", ")}
                </span>
              ) : null}
              <span>Member since {user.createdAt.getFullYear()}</span>
            </div>
            {user.ratingCount > 0 ? (
              <div className="mt-1 flex items-center gap-1 text-sm">
                <Star className="size-4 fill-yellow-400 text-yellow-400" />
                <span className="font-medium">{user.ratingAvg?.toFixed(1)}</span>
                <span className="text-muted-foreground">
                  ({user.ratingCount} review{user.ratingCount === 1 ? "" : "s"})
                </span>
              </div>
            ) : null}
            {user.bio ? <p className="mt-2 max-w-xl text-sm">{user.bio}</p> : null}
          </div>
        </div>
        {!isSelf && session?.user ? <ReportDialog reportedUserId={user.id} /> : null}
      </div>

      <h2 className="mb-4 text-lg font-semibold">
        Active listings ({listings.length})
      </h2>
      <ListingGrid
        listings={listings}
        emptyMessage={`${user.name ?? "This member"} has no active listings.`}
      />

      {reviews.length > 0 ? (
        <div className="mt-10">
          <h2 className="mb-4 text-lg font-semibold">Reviews ({reviews.length})</h2>
          <div className="space-y-4">
            {reviews.map((review) => (
              <div key={review.id} className="flex gap-3 rounded-lg border p-3">
                <Avatar className="size-9 shrink-0">
                  {review.reviewer.image ? (
                    <AvatarImage src={review.reviewer.image} alt={review.reviewer.name ?? ""} />
                  ) : null}
                  <AvatarFallback className="text-xs">
                    {(review.reviewer.name ?? "U").slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{review.reviewer.name ?? "Member"}</span>
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={
                            i < review.rating
                              ? "size-3.5 fill-yellow-400 text-yellow-400"
                              : "size-3.5 text-muted-foreground"
                          }
                        />
                      ))}
                    </div>
                    <span className="text-xs text-muted-foreground">{timeAgo(review.createdAt)}</span>
                  </div>
                  {review.comment ? <p className="mt-1 text-sm">{review.comment}</p> : null}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  )
}
