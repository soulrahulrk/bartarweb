@AGENTS.md

# Barter — project guide for Claude

OLX-style **barter** marketplace (India). List an item → others offer item/cash/both
→ owner accepts → in-app chat to arrange the trade. No platform payments in v1.

## Stack & conventions

- **Next.js 16 App Router + TypeScript**, React 19. `params`/`searchParams`/`cookies()`/
  `headers()` are **async** — always `await` them. Read `node_modules/next/dist/docs/`
  before using unfamiliar Next 16 APIs.
- **shadcn/ui** uses the unified **`radix-ui`** package (e.g. `import { Slot } from "radix-ui"`,
  use `Slot.Root`), NOT individual `@radix-ui/*` packages. UI components live in
  `src/components/ui/`.
- **Tailwind v4** — CSS-based config in `src/app/globals.css` (`@import "tailwindcss"`,
  `@theme`). No `tailwind.config.js`.
- **Prisma 6** (pinned — do not upgrade to 7, which requires driver adapters +
  `prisma.config.ts`). Schema in `prisma/schema.prisma`. Client singleton at
  `src/lib/prisma.ts` (import `{ prisma }`).
- **Auth.js v5** in `src/auth.ts` (database sessions, Prisma adapter, Google + Resend).
  Providers are registered conditionally on env presence. Guard server code with
  `requireUser()` / `getSession()` from `src/lib/auth-helpers.ts`. `session.user.id`
  and `session.user.username` are augmented in `src/types/next-auth.d.ts`.
- **Validation:** Zod on every server action / form input. Typed env in `src/env.ts`.

## Domain model (see `prisma/schema.prisma`)

User · Category · Listing (+ ListingImage) · Offer (+ OfferItem) · Conversation (+ Message)
· Favorite · Notification. Listing status: `ACTIVE → RESERVED → TRADED` (or `REMOVED`).
Offer type `CASH | ITEM | MIXED`, status `PENDING | ACCEPTED | REJECTED | WITHDRAWN`.
On offer accept: listing → RESERVED, a Conversation is created/linked, phone reveal unlocks.

## Conventions

- Prefer **React Server Components** + **server actions** for mutations (with Zod + authz checks).
- Money is **INR integers** (`*Inr` fields) — no floats.
- Keep category list in sync between `prisma/seed.ts` and `src/lib/categories.ts`.
