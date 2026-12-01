<div align="center">

# Lockd

**Escrow for off-platform freelance work.** A freelancer sends a quote link, the client locks the amount over UPI, and funds are released on approval or automatically 7 days after delivery.

[![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Astryx](https://img.shields.io/badge/Astryx_design_system-4F46E5?style=for-the-badge)](https://github.com/meta/astryx)
<br>
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org)
[![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://www.prisma.io)
[![Clerk](https://img.shields.io/badge/Clerk-6C47FF?style=for-the-badge&logo=clerk&logoColor=white)](https://clerk.com)
[![Solidity](https://img.shields.io/badge/Solidity-363636?style=for-the-badge&logo=solidity&logoColor=white)](https://soliditylang.org)
[![Polygon](https://img.shields.io/badge/Polygon-7B3FE4?style=for-the-badge&logo=polygon&logoColor=white)](https://polygon.technology)
<br>
[![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com)
[![Railway](https://img.shields.io/badge/Railway-0B0D0E?style=for-the-badge&logo=railway&logoColor=white)](https://railway.com)
[![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white)](https://github.com/mano45sudo-lgtm/lockd/actions)

[![CI](https://github.com/mano45sudo-lgtm/lockd/actions/workflows/ci.yml/badge.svg)](https://github.com/mano45sudo-lgtm/lockd/actions/workflows/ci.yml)
[![Live](https://img.shields.io/badge/live-Railway-4F46E5)](https://web-production-2f86fa05.up.railway.app)
[![Contract tests](https://img.shields.io/badge/contract_tests-15%2F15_passing-2EA043)](packages/contracts/test)

[Live app](https://web-production-2f86fa05.up.railway.app) · [Staging](https://web-staging-0076afd4.up.railway.app) · [Product brief](docs/Product_Brief.pdf) · [Architecture](docs/ARCHITECTURE.md)

</div>

![Lockd: freelancer dashboard and the client's quote page on a phone](docs/media/lockd-hero.jpg)

## Overview

Most freelance work in India is sourced through WhatsApp, Instagram and LinkedIn, outside any marketplace. There is no agreed scope, no held payment and no invoice, so the freelancer carries the risk of non-payment and the client carries the risk of non-delivery. Marketplace escrow (Upwork, Fiverr) only covers jobs that originate on the marketplace.

Lockd adds escrow to a job found anywhere. The client needs only a link: no account, no app.

## Job lifecycle

Every job is a state machine defined in [`packages/shared/src/jobState.ts`](packages/shared/src/jobState.ts). All writes go through `assertTransition`, so an illegal transition throws instead of corrupting a job.

```
DRAFT → SENT → VIEWED → ACCEPTED → FUNDED → DELIVERED → RELEASED
                  │          │                  │  │
                  └──────────┴──► EXPIRED       │  └──► AUTO_RELEASED   (7 days, no response)
                                                ▼
                         FUNDED / DELIVERED ──► DISPUTED ──► RESOLVED | REFUNDED
```

| Step | Actor | What the system does |
|---|---|---|
| Quote | Freelancer | Builds line items, discount, GST (CGST + SGST or IGST by place of supply), revisions and cancellation terms. Publishes a public link `/q/<slug>`. |
| Accept | Client | Terms are canonicalised (sorted-key JSON) and hashed with SHA-256. The fingerprint is stored and, in chain mode, written on-chain as `bytes32`. |
| Lock | Client | Pays by UPI into escrow. Funds are held by the platform, never by the freelancer. |
| Deliver | Freelancer | Uploads files. Each file is fingerprinted; the client only receives watermarked previews (images, PDF, DOCX, video). |
| Release | Client / timer | Approval, or the auto-release job 7 days after delivery, releases funds, unlocks originals and issues a GST tax invoice. |
| Dispute | Either side | Freezes funds. A reviewer sees the quote, the delivery and both statements, then releases, refunds or splits. |

Milestone jobs (2–10 stages) cycle `DELIVERED → ACCEPTED` after each stage is released, so every stage is funded before work on it begins.

## Architecture

```
apps/web (Next.js 16, App Router)
 ├─ Server actions        quote, accept, lock, deliver, approve, dispute
 ├─ Route handlers        /api/quotes, /api/files, /api/invoices, /api/push, /api/cron/auto-release, /api/health
 ├─ lib/jobs.ts           job rules and transitions (uses packages/shared)
 ├─ lib/escrow/           EscrowService: mock (DB ledger) | chain (LockdEscrow via ethers.js)
 ├─ lib/watermark.ts      sharp, pdf-lib, mammoth, ffmpeg
 └─ lib/pdf.ts            quote and invoice PDFs
        │
        ├── PostgreSQL (Prisma 6, migrations applied on container start)
        ├── Clerk (freelancer auth; client links are unauthenticated, scoped by slug)
        └── LockdEscrow.sol (optional; Polygon Amoy or a local Hardhat chain)
```

Design decisions:

- **Money is integer paise** end to end (`Paise = number`), and the fee is in basis points (`PLATFORM_FEE_BPS = 1000`, 10%). No floating-point rupee amounts are stored.
- **Shared domain package.** The state machine, GST maths, fee and fingerprinting live in `packages/shared` and are used by both the web app and tests, so the rules exist in one place.
- **Escrow behind an interface.** `ESCROW_MODE=mock` records the ledger in Postgres; `ESCROW_MODE=chain` calls the contract through a relayer wallet. Users never handle crypto in either mode.
- **Timers are idempotent.** Auto-release and quote expiry run on an interval inside the server and through `/api/cron/auto-release` (guarded by `CRON_SECRET`); re-running a pass is safe.
- **The client side is stateless.** Access is by unguessable slug, so the client flow works in any mobile browser without sign-up.

## Tech stack

| Layer | Stack |
|---|---|
| Frontend | Next.js 16, React 19, TypeScript, Astryx (Meta's design system) |
| Backend | Next.js server actions and route handlers (Node.js) |
| Database | PostgreSQL, Prisma |
| Auth | Clerk |
| Files and documents | sharp, ffmpeg, pdf-lib, mammoth |
| Smart contract (optional) | Solidity, Hardhat, ethers.js, Polygon |
| Infrastructure | Docker, Railway (production + staging), GitHub Actions |
| Payments | UPI (simulated; licensed escrow partner planned) |

## Repository layout

```
apps/web/              Next.js app: landing, freelancer app, client link (/q/…), reviewer (/review)
  prisma/              schema, migrations, demo seed
  src/lib/             jobs, escrow, watermarking, PDFs, session
packages/shared/       state machine, money (paise), GST, quote fingerprint, fee (unit tested)
packages/contracts/    LockdEscrow.sol, MockINR.sol, 15 Hardhat tests, deploy scripts
demo-video/            Remotion source for the product demo
docs/                  brief, phases, architecture, pitch notes
```

## Getting started

Requires Node 20+ (24 recommended), pnpm 10 (`corepack enable`) and Docker.

```bash
pnpm install
cp .env.example apps/web/.env              # add Clerk keys
docker run -d --name lockd-pg -e POSTGRES_PASSWORD=lockd -p 5432:5432 postgres:17
pnpm --filter web exec prisma migrate deploy
pnpm --filter web db:seed                  # demo data (wipes the local DB)
pnpm dev                                   # http://localhost:3000
```

Sign up at `/signin`. With `DEMO_MODE=true`, `/demo` signs in the seeded freelancer (`demo@lockd.app`) or reviewer (`reviewer@lockd.app`) without a password. Open a job's client link in a private window to act as the client.

```bash
pnpm test        # shared unit tests + contract tests
pnpm build       # production build
```

## Branches and CI/CD

```
ui-ux ───┐
         ├──► testing ──► main
backend ─┘    (staging)   (production)
```

| Branch | Purpose | Deploys to |
|---|---|---|
| `ui-ux` | Frontend work | — |
| `backend` | Backend and database work | — |
| `testing` | Integration of both | [Staging](https://web-staging-0076afd4.up.railway.app) (separate database, demo mode on) |
| `main` | Production | [Production](https://web-production-2f86fa05.up.railway.app) |

- **CI** (`ci.yml`) runs on every push and pull request: install, Prisma generate, shared tests, contract tests, production build.
- **Pipeline guard** (`pipeline-guard.yml`) fails any pull request that skips a stage: `testing` accepts only `ui-ux` or `backend`, `main` accepts only `testing`.
- **Auto PRs** (`auto-pr.yml`) open `ui-ux`/`backend → testing` on push, and `testing → main` once CI passes on `testing`.
- `main` and `testing` are protected: pull request required, `check` and `merge-direction` must pass, no force pushes.

## Status

| Done | Next |
|---|---|
| End-to-end escrow flow, milestones, disputes, reviewer | Real UPI escrow through a licensed partner |
| Watermarking, GST invoices, quote and invoice PDFs | Transactional email (quote sent, delivered, auto-release reminder) |
| Installable PWA with push notifications | Clerk production instance and custom domain |
| Clerk auth, PostgreSQL, production and staging on Railway | Pilot with 20–50 freelancers |
| `LockdEscrow` contract, 15/15 tests, deployed to Polygon Amoy | |

**Live on Polygon Amoy (testnet, chain id 80002):**

| Contract | Address |
|---|---|
| `LockdEscrow` | [`0xcD33180522088E051Ecf1bB9536c752676c6967b`](https://amoy.polygonscan.com/address/0xcD33180522088E051Ecf1bB9536c752676c6967b) |
| `MockINR` (rupee stand-in, 2 decimals) | [`0x1908FB753dc6b7FAa71ff76A945cfE175d10eDe0`](https://amoy.polygonscan.com/address/0x1908FB753dc6b7FAa71ff76A945cfE175d10eDe0) |

Operator, arbiter and fee recipient are the Lockd relayer wallet; the full record is in [`packages/contracts/deployments/amoy.json`](packages/contracts/deployments/amoy.json).

**Business model:** 10% fee on funds released to the freelancer.

<details>
<summary><b>Chain mode (local Hardhat or Polygon Amoy)</b></summary>

```bash
pnpm chain                     # terminal 1: local chain on :8545
pnpm chain:deploy              # terminal 2: deploys and prints contract addresses
```

In `apps/web/.env` set `ESCROW_MODE="chain"`, the two contract addresses, and `RELAYER_PRIVATE_KEY` (Hardhat's public test key #0, in `.env.example`). Then `pnpm --filter web db:reset` and `pnpm dev`. `pnpm chain:fast-forward` advances the chain 8 days to exercise auto-release.

For Polygon Amoy: fund a test-only wallet from a faucet, set `RELAYER_PRIVATE_KEY` in `packages/contracts/.env`, run `pnpm chain:deploy:amoy`, then set `CHAIN_RPC_URL`, the addresses and `CHAIN_EXPLORER_URL="https://amoy.polygonscan.com"` in `apps/web/.env`.

</details>

<details>
<summary><b>Deployment (Railway)</b></summary>

Railway project **lockd** has two environments, `production` (from `main`) and `staging` (from `testing`), each with:

- **web**: built from the root `Dockerfile`. A volume at `/data` stores uploads. Start command runs `prisma migrate deploy`, then `next start`. Health check: `/api/health`.
- **Postgres**: reached over the private network (`DATABASE_URL=${{Postgres.DATABASE_URL}}`).
- Variables: `DATABASE_URL`, `APP_URL`, `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `NEXT_PUBLIC_CLERK_*` URLs, `ESCROW_MODE`, `STORAGE_DIR=/data/storage`, `DEMO_MODE`, `TIMERS_INTERVAL_MINUTES`, `CRON_SECRET`, `PORT=3000`.

Schema changes: edit `schema.prisma`, run `pnpm --filter web exec prisma migrate dev --name <change>`, commit the migration; the next deploy applies it. Local container: `docker compose up -d --build`.

</details>

<details>
<summary><b>Design system (Astryx theme)</b></summary>

The UI uses [Astryx](https://github.com/meta/astryx) with a Lockd theme (neutral + indigo accent). Edit `apps/web/src/theme/lockdTheme.ts`, then rebuild:

```bash
pnpm --filter web exec astryx theme build src/theme/lockdTheme.ts --out src/theme/built/theme.css
```

See [`apps/web/DESIGN.md`](apps/web/DESIGN.md) and [`apps/web/PRODUCT.md`](apps/web/PRODUCT.md).

</details>

## Docs

[Product brief](docs/Product_Brief.pdf) · [Build phases](docs/PHASES.md) · [Architecture](docs/ARCHITECTURE.md) · [Pitch demo script](docs/PITCH_DEMO.md) · [Demo video](https://drive.google.com/file/d/1VMw4sOXJuZI9Znq9JW2l15cyN-Xp81o8/view?usp=sharing)
