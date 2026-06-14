import type { Metadata } from "next"
import { Inbox } from "lucide-react"
import { requireUser } from "@/lib/auth-helpers"
import { getReceivedOffers, getSentOffers } from "@/lib/offers"
import { OfferCard } from "@/components/offer-card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export const metadata: Metadata = { title: "My offers" }

export default async function OffersPage() {
  const user = await requireUser()
  const [received, sent] = await Promise.all([
    getReceivedOffers(user.id),
    getSentOffers(user.id),
  ])

  const pendingReceived = received.filter((o) => o.status === "PENDING").length

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-semibold">My offers</h1>

      <Tabs defaultValue="received">
        <TabsList>
          <TabsTrigger value="received">
            Received{pendingReceived > 0 ? ` (${pendingReceived})` : ""}
          </TabsTrigger>
          <TabsTrigger value="sent">Sent</TabsTrigger>
        </TabsList>

        <TabsContent value="received" className="space-y-3 pt-4">
          {received.length > 0 ? (
            received.map((offer) => (
              <OfferCard key={offer.id} offer={offer} perspective="received" />
            ))
          ) : (
            <EmptyState message="No offers on your listings yet." />
          )}
        </TabsContent>

        <TabsContent value="sent" className="space-y-3 pt-4">
          {sent.length > 0 ? (
            sent.map((offer) => (
              <OfferCard key={offer.id} offer={offer} perspective="sent" />
            ))
          ) : (
            <EmptyState message="You haven't made any offers yet." />
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed py-16 text-center text-muted-foreground">
      <Inbox className="size-8" />
      <p>{message}</p>
    </div>
  )
}
