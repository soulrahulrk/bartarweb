# Barter — swap-anything marketplace

An OLX-style marketplace built around **barter**: list an item, and others offer
an item, cash (₹), or both. The owner accepts an offer, then the two parties sort
out the trade over in-app chat. Built for India, nationwide.

## Tech stack

- **Next.js 16** (App Router, TypeScript) + **React 19**
- **Tailwind CSS v4** + **shadcn/ui** (radix-ui)
- **PostgreSQL** + **Prisma 6** ORM
- **Auth.js (NextAuth v5)** — Google OAuth + Resend email magic-link, database sessions
- Validation with **Zod**, typed env with **@t3-oss/env-nextjs**
- Planned: UploadThing (images), Pusher (realtime chat), deploy on Vercel

## Getting started

1. **Install deps**

   ```bash
   npm install
   ```

2. **Configure environment** — copy `.env.example` to `.env` and fill in:
   - `DATABASE_URL` — a Postgres connection string (e.g. a free [Neon](https://neon.tech) DB)
   - `AUTH_SECRET` — generate with `npx auth secret` or `openssl rand -base64 32`
   - `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` — from Google Cloud Console (optional)
   - `AUTH_RESEND_KEY` — from [Resend](https://resend.com) for email magic-link (optional)

   > Sign-in providers are optional locally — the app boots without them, and the
   > sign-in page shows whichever you've configured.

3. **Set up the database**

   ```bash
   npm run db:push     # create tables from the Prisma schema
   npm run db:seed     # seed categories
   ```

4. **Run it**

   ```bash
   npm run dev         # http://localhost:3000
   ```

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` / `start` | Production build / serve |
| `npm run lint` | ESLint |
| `npm run db:push` | Push schema to the DB (no migration history) |
| `npm run db:migrate` | Create + apply a dev migration |
| `npm run db:seed` | Seed categories |
| `npm run db:studio` | Open Prisma Studio |

## Roadmap (build phases)

- **Phase 0 — Foundation** ✅ scaffold, auth, schema, app shell
- **Phase 1 — Listings** ✅ CRUD + image upload + browse/search
- **Phase 2 — Barter offers** ✅ make/accept/reject offers (item / cash / mixed)
- **Phase 3 — In-app chat** ✅ realtime messaging (Pusher) + phone reveal — **MVP complete**
- **Phase 4 — Trust & polish** ✅ settings page, favorites/saved listings, ratings & reviews per trade, report listings/users, admin moderation panel (`/admin/reports`, gated by `ADMIN_EMAILS`)

See the full plan in the project plan file.
