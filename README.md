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
| 2 · Real smart-contract escrow (Hardhat → Polygon Amoy) | Next |
| 3 · Disputes, milestones, more watermark types | Planned |
| 4 · Demo hardening (deploy, PWA, notifications) | Planned |

## What the prototype does

**Freelancer (app)**
1. Sign in with name + email (prototype: no password).
2. **New quote:** client, scope, price, deadline, revisions, lock amount. Live hints warn when part of the price isn't locked.
3. Share the client link (copy or WhatsApp). See when the client opens it.
4. **Jobs** dashboard: total locked, released so far, each job's status.
5. When the money is **Locked**, upload the work. **Auto-watermark is always on.**
6. The invoice is created automatically from the quote. Quote and invoice download as PDFs.

**Client (link, no login)**
1. Read the quote and why locking is safe ("held, not sent").
2. **Accept** — the quote is fingerprinted (SHA-256) so it can't be changed later.
3. **Lock** the amount with UPI (simulated).
4. See a **watermarked preview** of the delivery and the invoice.
5. **Approve** (and pay any unlocked balance) → payment released → **original files unlock**.
6. If the client does nothing for 7 days after delivery, the locked amount is released automatically.

Not in the prototype yet: real UPI, on-chain escrow, disputes, milestones, video/Word previews.

## Repo layout

```
apps/web/                Next.js PWA – freelancer app + public client link
  prisma/schema.prisma     Freelancer, Client, Quote, Deal, DeliveryFile, Milestone, Invoice, Dispute
  prisma/seed.ts           Demo data
  src/lib/jobs.ts          All job rules: quote → accept → lock → deliver → approve, timers
  src/lib/watermark.ts     Auto-watermark previews (images: sharp, PDFs: pdf-lib)
  src/lib/pdf.ts           Quote + invoice PDFs
  src/lib/escrow/          EscrowService interface, MockEscrow (Phase 1), ChainEscrow (Phase 2)
  src/app/                 Screens (/, /quotes/new, /jobs/[id], /q/[slug]) and API routes
packages/contracts/      Hardhat – LockdEscrow.sol, MockINR.sol, tests, deploy script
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
pnpm --filter web db:push      # create the SQLite database
pnpm --filter web db:seed      # demo data (wipes the local DB)
pnpm dev                       # http://localhost:3000
```

Sign in with **demo@lockd.app** to see the demo jobs. To try the client side, open a job's link
in a private window (or sign out), so you're not recognised as the freelancer.

Other commands:

```bash
pnpm --filter web db:reset   # reset DB + reseed
pnpm test                    # shared + contract tests
pnpm build
pnpm contracts:compile
pnpm chain                   # local Hardhat node on :8545
pnpm --filter contracts deploy:local
```
