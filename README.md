# QuoteLock *(working name)*

**Quote. Lock. Invoice.** Get paid for freelance work you found yourself.

Freelancers in India find clients on WhatsApp, Instagram and LinkedIn, where nothing protects them.
The freelancer sends a quote link; the client accepts and pays by UPI; the money is locked in a smart
contract; on approval (or after 7 days of silence) it is released and an invoice is generated.

- Product brief: [`docs/Product_Brief.pdf`](docs/Product_Brief.pdf)
- Build plan: [`docs/PHASES.md`](docs/PHASES.md)
- Architecture: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)

## Repo layout

```
apps/web/              Next.js PWA – freelancer app + public client link (/q/[id])
  prisma/schema.prisma   Freelancer, Client, Quote, Deal, Milestone, Invoice, Dispute
  src/lib/escrow/        EscrowService interface, MockEscrow (Phase 1), ChainEscrow (Phase 2)
packages/contracts/    Hardhat – QuoteLockEscrow.sol, MockINR.sol, tests, deploy script
packages/shared/       Job state machine, money (paise), quote fingerprint, ghosting rule
docs/                  Brief, phases, architecture
```

## Getting started

Requires Node 20+ (24 recommended) and pnpm 10 (`corepack enable` picks the pinned version).

```bash
pnpm install
cp .env.example apps/web/.env
cp .env.example packages/contracts/.env
pnpm --filter web db:push      # create the SQLite database
pnpm dev                       # http://localhost:3000
```

Other commands:

```bash
pnpm test                # shared + contract tests
pnpm contracts:compile
pnpm chain               # local Hardhat node on :8545
pnpm --filter contracts deploy:local
pnpm build
```

## Status

Phase 0 (repo setup) done. Next: Phase 1 clickable prototype — see [`docs/PHASES.md`](docs/PHASES.md).
