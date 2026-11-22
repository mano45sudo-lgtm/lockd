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
| 3 · Disputes, milestones, more watermark types | Next |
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

**On-chain escrow (blockchain mode)**
- The money is held by the `LockdEscrow` smart contract, not by Lockd or either side.
- The quote fingerprint, lock, delivery and release are each recorded on-chain and shown as **Verified on-chain** (with explorer links on Amoy), also in the invoice PDF.
- Users never see crypto or need a wallet: Lockd's server wallet sends the transactions. After the (simulated) UPI payment it mints the same amount of a demo rupee token (`MockINR`) and locks it.
- Disputes freeze the money in the contract; only the appointed arbiter can split it (screens come in Phase 3).

Not built yet: real UPI, dispute screens, milestones, video/Word previews.

## Repo layout

```
apps/web/                Next.js PWA – freelancer app + public client link
  prisma/schema.prisma     Freelancer, Client, Quote, Deal, DeliveryFile, Milestone, Invoice, Dispute
  prisma/seed.ts           Demo data
  src/lib/jobs.ts          All job rules: quote → accept → lock → deliver → approve, timers
  src/lib/watermark.ts     Auto-watermark previews (images: sharp, PDFs: pdf-lib)
  src/lib/pdf.ts           Quote + invoice PDFs
  src/lib/escrow/          EscrowService interface, MockEscrow, ChainEscrow (server wallet → contract)
  src/app/                 Screens (/, /quotes/new, /jobs/[id], /q/[slug]) and API routes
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
pnpm --filter web db:push      # create the SQLite database
pnpm --filter web db:seed      # demo data (wipes the local DB)
pnpm dev                       # http://localhost:3000
```

Sign in with **demo@lockd.app** to see the demo jobs. To try the client side, open a job's link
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

### Other commands

```bash
pnpm test                    # shared + contract tests
pnpm build
pnpm contracts:compile
```
