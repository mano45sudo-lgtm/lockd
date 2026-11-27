# Lockd

**Quote. Lock. Invoice.** Get paid for freelance work you found yourself.

Freelancers in India find clients on WhatsApp, Instagram and LinkedIn, where nothing protects them.
The freelancer sends a quote link; the client accepts and pays by UPI; the money is locked in escrow;
the client sees a watermarked preview of the work; on approval (or after 7 days of silence) the money
is released, the original files unlock and an invoice is generated.

- Product brief: [`docs/Product_Brief.pdf`](docs/Product_Brief.pdf)
- Build plan: [`docs/PHASES.md`](docs/PHASES.md)
- Architecture: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)

## Status

| Phase | State |
|---|---|
| 0 · Repo & foundations | ✅ Done |
| 1 · Clickable prototype (off-chain, mock escrow) | ✅ Done — 22 Nov 2026 |
| 2 · Real smart-contract escrow | ✅ Done on a local chain — 22 Nov 2026. Polygon Amoy deploy waiting on a funded testnet wallet ([#13](https://github.com/mano45sudo-lgtm/lockd/issues/13)) |
| 3 · Disputes, reviewer, milestones, video/Word previews | ✅ Done — 22 Nov 2026 |
| 4 · Demo hardening: installable app, notifications, timers, demo tools, Docker | ✅ Done — 22 Nov 2026. Container build untested ([#22](https://github.com/mano45sudo-lgtm/lockd/issues/22)); hosting needs your account |
| 4.5 · SaaS redesign: Saas UI design system, landing page, app shell | ✅ Done — 22 Nov 2026 |
| 4.6 · Move the app UI to the Astryx design system | ✅ Done — 27 Nov 2026 |
| 5 · Real sign-in (Clerk), PostgreSQL, live on Railway; waitlist retired, product is `main` | ✅ Done — 27 Nov 2026 |
| 5 · Pilot with real freelancers | Next |

## What the prototype does

**Look and feel:** a SaaS-style product built on [Astryx](https://github.com/meta/astryx) (Meta's open-source design system: its neutral theme with Lockd's indigo accent, built to CSS; no Chakra or Emotion). To change theme colours, edit `apps/web/src/theme/lockdTheme.ts` and rebuild it with `pnpm --filter web exec astryx theme build src/theme/lockdTheme.ts --out src/theme/built/theme.css`. A public landing page at `/`; the signed-in app at `/app` with a sidebar, money totals and a jobs table you can filter (All / Locked / Awaiting client / Closed); two-column job pages with a five-step progress bar; a phone-first client page; light and dark mode. Design rules: [`apps/web/DESIGN.md`](apps/web/DESIGN.md). Product context: [`apps/web/PRODUCT.md`](apps/web/PRODUCT.md).

**Freelancer (app)**
1. Sign in or sign up with [Clerk](https://clerk.com) at `/signin` (the landing page's button leads there). The first sign-in links the Clerk account to a Lockd freelancer by email, or creates one.
2. **New quote** (a full quote builder with a live preview of what the client sees): numbered quotes (Q-2026-0001) with a validity period, client company and GSTIN, **line items** (fixed, hourly, per day/item/page), discount, optional **GST** (your GSTIN, SAC code, CGST+SGST or IGST picked from the two states, rounded to whole rupees), what's included / not included, start date and deadline, revisions + extra revision rate, cancellation fee, ownership on full payment, a note, and either **one payment** (with a lock amount) or **milestones**. Everything is fingerprinted on acceptance and carried into the client page, quote PDF and (tax) invoice PDF.
3. Share the client link (copy or WhatsApp). See when the client opens it.
4. **Jobs** dashboard (`/app`): locked now, released so far, awaiting client, and a jobs table you can filter by state.
5. When the money is **Locked**, upload the work. **Auto-watermark is always on** for images, PDFs, Word documents and videos.
6. The invoice is created automatically from the quote (one per milestone). Quote and invoice download as PDFs.
7. Something wrong? **Raise a dispute** — the money freezes until a reviewer decides.

**Client (link, no login)**
1. Read the quote and why locking is safe ("held, not sent").
2. **Accept** — the quote is fingerprinted (SHA-256) so it can't be changed later.
3. **Lock** the amount with UPI (simulated). For milestones: lock one stage at a time; the next stage is locked only after the previous one is approved.
4. See a **watermarked preview** of the delivery and the invoice.
5. **Approve** (and pay any unlocked balance) → payment released → **original files unlock**.
6. If the client does nothing for 7 days after delivery, the locked amount is released automatically.
7. Either side can **raise a dispute** while money is locked; the other side can reply once.

**Reviewer** (sign in as an email listed in `ARBITER_EMAILS`, demo: **reviewer@lockd.app**)
- `/review` lists open disputes. Each shows the accepted quote and fingerprint, the delivery (originals and their fingerprints), both sides' messages and the on-chain record.
- Decide: release all, refund all, or split — and whether the client gets the original files. The decision pays out from escrow immediately.

**On-chain escrow (blockchain mode)**
- The money is held by the `LockdEscrow` smart contract, not by Lockd or either side.
- The quote fingerprint, lock, delivery and release are each recorded on-chain and shown as **Verified on-chain** (with explorer links on Amoy), also in the invoice PDF.
- Users never see crypto or need a wallet: Lockd's server wallet sends the transactions. After the (simulated) UPI payment it mints the same amount of a demo rupee token (`MockINR`) and locks it.
- Each milestone is its own on-chain deal, so the contract never holds more than one stage per job.
- Disputes freeze the money in the contract; only the appointed arbiter key can release, refund or split it.

**App & notifications**
- Installable on phones (home-screen icon, opens full screen, offline screen).
- Push notifications (freelancer: on the Jobs screen; client: on the link) for: quote opened/accepted, money locked, work delivered, released / auto-released, next milestone ready, dispute raised/decided.
- The 7-day auto-release and quote expiry run on a timer, so nobody needs to open the job.

**Demo tools** (only with `DEMO_MODE=true`): `/demo` resets the demo data, signs you in as the freelancer or reviewer in one tap, and shows a QR code per client link for the second phone. Pitch script: [`docs/PITCH_DEMO.md`](docs/PITCH_DEMO.md). Event plan: [`docs/HACKATHON_PLAN.md`](docs/HACKATHON_PLAN.md).

**Sign-in.** [Clerk](https://clerk.com) handles sign-in and sign-up (`src/proxy.ts`, `/signin`); set `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY`. Sign-in methods (email code, password, Google, GitHub, phone) are chosen in the Clerk dashboard. With `DEMO_MODE=true`, `/demo` can still sign in seeded accounts with one tap.

Not built yet: real UPI, Postgres + cloud file storage.

## Repo layout

```
apps/web/                Next.js PWA – freelancer app + public client link
  prisma/schema.prisma     Freelancer, Client, Quote, Deal, DeliveryFile, Milestone, Invoice, Dispute
  prisma/seed.ts           Demo data (freelancer + reviewer, jobs in every state)
  src/lib/jobs.ts          All job rules: quote → accept → lock → deliver → approve, milestones, disputes, timers
  src/lib/watermark.ts     Auto-watermark previews (images, PDFs, Word .docx, video)
  src/lib/review.ts        Dispute reviewers
  src/lib/pdf.ts           Quote + invoice PDFs
  src/lib/escrow/          EscrowService interface, MockEscrow, ChainEscrow (server wallet → contract)
  src/app/                 Landing (/), app screens in (app)/ (/app, /quotes/new, /jobs/[id], /review), client link /q/[slug], API routes
  src/components/lockd/    Lockd building blocks: app frame, page header, status badges, panels, deal progress
  src/components/setup/AstryxProvider.tsx   Astryx theme, Next.js links, light/dark switch
  src/app/globals.css      Astryx stylesheets + a few layout helpers (page rail, quote layout)
packages/contracts/      Hardhat – LockdEscrow.sol, MockINR.sol, 15 tests, deploy + fast-forward scripts
packages/shared/         Job state machine, money (paise), quote fingerprint, ghosting rule
docs/                    Brief, phases, architecture
```

## Getting started

Requires Node 20+ (24 recommended) and pnpm 10 (`corepack enable` picks the pinned version).
On Windows, keep the repo in a short folder path (e.g. `C:\dev\lockd`): Windows can't launch tools from paths over 260 characters.

```bash
pnpm install
cp .env.example apps/web/.env
cp .env.example packages/contracts/.env
# Local Postgres (Docker Desktop running):
docker run -d --name lockd-pg -e POSTGRES_PASSWORD=lockd -p 5432:5432 postgres:17
pnpm --filter web exec prisma migrate deploy   # create the tables
pnpm --filter web db:seed      # demo data (wipes the local DB)
pnpm dev                       # http://localhost:3000 (landing) · /app (dashboard)
```

Add your Clerk keys to `apps/web/.env`, then sign up at `/signin`. With `DEMO_MODE=true`, the buttons on `/demo` sign in **demo@lockd.app** to see the demo jobs (including a milestone job and an open dispute), or **reviewer@lockd.app** to decide disputes. To try the client side, open a job's link
in a private window (or sign out), so you're not recognised as the freelancer.

This runs in **mock mode** (no blockchain). To run with the real contract:

### Blockchain mode on your computer

```bash
pnpm chain                     # terminal 1: local blockchain on :8545 (keep it running)
pnpm chain:deploy              # terminal 2: deploys and prints the contract addresses
```

In `apps/web/.env` set `ESCROW_MODE="chain"`, paste the two printed addresses, and set
`RELAYER_PRIVATE_KEY` to Hardhat's public test key #0 (it's in `.env.example`). Then:

```bash
pnpm --filter web db:reset     # demo data, now recorded on-chain
pnpm dev
pnpm chain:fast-forward        # demo: move the chain 8 days ahead to show auto-release
```

The local chain forgets everything when stopped: redeploy and reseed after restarting it.

### Polygon Amoy (public testnet)

1. Create a **new** wallet used only for testing (never a real wallet) and get free test POL from the Polygon or Alchemy faucet.
2. In `packages/contracts/.env` set `RELAYER_PRIVATE_KEY` (and optionally `AMOY_RPC_URL` from Alchemy/Infura).
3. `pnpm --filter contracts deploy:amoy` → writes `packages/contracts/deployments/amoy.json` and prints the addresses.
4. In `apps/web/.env`: `ESCROW_MODE="chain"`, `CHAIN_RPC_URL` = the Amoy URL, the same `RELAYER_PRIVATE_KEY`, the two addresses, and `CHAIN_EXPLORER_URL="https://amoy.polygonscan.com"`.

### Live: Railway

Production runs on [Railway](https://railway.com), project **lockd**:

- **web**: built from the root `Dockerfile` on every push to `main`. A 500 MB volume at `/data` holds uploaded files (`STORAGE_DIR=/data/storage`). On start it runs `prisma migrate deploy`, then `next start`. Health check: `/api/health`. Auto-release runs every `TIMERS_INTERVAL_MINUTES` inside the server.
- **Postgres**: Railway PostgreSQL; `DATABASE_URL=${{Postgres.DATABASE_URL}}` (private network only).
- URL: https://web-production-2f86fa05.up.railway.app (add a custom domain under web → Settings → Networking).
- Variables on **web**: `DATABASE_URL`, `APP_URL`, `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` (also used at build time), `CLERK_SECRET_KEY`, the `NEXT_PUBLIC_CLERK_*` URLs, `ESCROW_MODE=mock`, `STORAGE_DIR`, `DEMO_MODE=false`, `TIMERS_INTERVAL_MINUTES`, `CRON_SECRET`. Optional: VAPID keys for push, `ARBITER_EMAILS` for dispute reviewers.
- Schema changes: edit `schema.prisma`, run `pnpm --filter web exec prisma migrate dev --name <change>` against your local Postgres, commit the new folder in `prisma/migrations`; the next deploy applies it.

Clerk is on a development instance (`pk_test_…`). Before real users, create the production instance in Clerk, add the domain, and swap both keys on Railway.

### Run the container yourself

```bash
cp .env.example apps/web/.env.production     # fill in Clerk keys, CRON_SECRET, etc.
docker compose up -d --build                 # app + Postgres, http://localhost:3000
```

### Other commands

```bash
pnpm test                    # shared + contract tests
pnpm build
pnpm contracts:compile
pnpm --filter web vapid      # new push-notification keys
pnpm --filter web icons      # regenerate app icons
```
