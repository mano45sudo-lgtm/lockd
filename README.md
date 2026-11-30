<div align="center">

# 🔒 Lockd

### Quote. Lock. Invoice.

**Escrow for freelance work you find yourself.** The client locks the money by UPI before you start, and you get paid when the work is done.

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

<br>

[![Watch the Lockd demo](docs/media/lockd-demo.jpg)](https://drive.google.com/file/d/1VMw4sOXJuZI9Znq9JW2l15cyN-Xp81o8/view?usp=sharing)

**[▶ Watch the demo](https://drive.google.com/file/d/1VMw4sOXJuZI9Znq9JW2l15cyN-Xp81o8/view?usp=sharing)** · **[Open the live app](https://web-production-2f86fa05.up.railway.app)** · **[Product brief](docs/Product_Brief.pdf)**

</div>

---

## The problem

Freelancers in India find most of their clients on WhatsApp, Instagram and LinkedIn. They do the work, send it over, and then the client goes quiet. Nothing protects them: no agreed quote, no money held, no invoice. Clients have the opposite fear: paying up front for work that never arrives.

Fiverr and Upwork protect work found on their marketplaces. **Lockd protects the work you find yourself.**

## How it works

| | Step | What happens |
|---|---|---|
| 1 | **Quote** | The freelancer builds a proper quote (line items, GST, terms) and shares one link. |
| 2 | **Accept** | The client opens it on their phone (no app, no sign-up) and accepts. The quote is sealed with a fingerprint. |
| 3 | **Lock** | The client locks the money by UPI. Lockd holds it, not the freelancer. |
| 4 | **Deliver** | The freelancer uploads the work. The client sees watermarked previews only. |
| 5 | **Release** | On approval, or after 7 days of silence, the money is released, the original files unlock and a GST invoice is made. |
| ⚖️ | **Dispute** | Either side can freeze the money. A Lockd reviewer decides: release, refund or split. |

## Features

- **Pro quote builder**: line items, discount, GST (CGST + SGST or IGST), revisions, cancellation fee, live client preview, quote PDF.
- **Milestones**: split big jobs into 2–10 stages, each locked before work on it starts.
- **Client needs nothing**: a link that works on any phone. No account, no app.
- **Auto-watermark**: images, PDFs, Word documents and videos, always on until release.
- **Automatic invoices**: tax invoices with GSTINs and place of supply, as PDFs.
- **Tamper-proof deal**: the accepted quote and every delivered file are fingerprinted (SHA-256).
- **7-day auto-release**: freelancers never get ghosted.
- **Disputes with a reviewer**: each side states its case once; the reviewer sees the quote, the delivery and both sides.
- **Installable phone app** with push alerts (opened, accepted, locked, delivered, released, disputes).
- **Optional on-chain escrow**: the `LockdEscrow` smart contract records the quote fingerprint, the lock, the delivery and the release. Users never see crypto.

## Tech stack

| Layer | Stack |
|---|---|
| Frontend | Next.js 16, React 19, TypeScript, Astryx (Meta's design system) |
| Backend | Next.js server actions and API routes (Node.js) |
| Database | PostgreSQL, Prisma |
| Authentication | Clerk |
| Files & documents | sharp, ffmpeg, pdf-lib, mammoth, SHA-256 fingerprints |
| Blockchain (optional) | Solidity, Hardhat, ethers.js, Polygon |
| Hosting | Railway (Docker), PostgreSQL + volume |
| CI/CD | GitHub Actions, pnpm monorepo |
| Payments | UPI (simulated today; a licensed escrow partner next) |

## Status

| Done | Next |
|---|---|
| ✅ Full escrow flow: quote → accept → lock → deliver → release | 🔜 Real UPI escrow through a licensed partner (simulated today) |
| ✅ Milestones, disputes, reviewer | 🔜 Emails to clients (quote sent, delivered, auto-release reminder) |
| ✅ Watermarking, invoices, quote and invoice PDFs | 🔜 Pilot with 20–50 freelancers |
| ✅ Installable app with push notifications | 🔜 Clerk production instance and a custom domain |
| ✅ Real sign-in (Clerk) and PostgreSQL, live on Railway | |
| ✅ Smart-contract escrow, 15/15 tests passing (local chain) | |

**Business model:** 10% fee, charged only when money is released to the freelancer.

## Repo layout

```
apps/web/              Next.js app: landing, freelancer app, client link (/q/…), reviewer (/review)
  prisma/              PostgreSQL schema, migrations, demo seed
  src/lib/jobs.ts      Job rules: quote → accept → lock → deliver → approve, milestones, disputes, timers
  src/lib/escrow/      Escrow service: mock or on-chain
  src/lib/watermark.ts Auto-watermark (images, PDFs, Word, video)
  src/lib/pdf.ts       Quote and invoice PDFs
packages/shared/       Job state machine, money (paise), GST maths, quote fingerprint, fee
packages/contracts/    LockdEscrow.sol + MockINR.sol, 15 Hardhat tests, deploy scripts
demo-video/            The demo video (Remotion), its script and storyboard
docs/                  Brief, phases, architecture, pitch notes
```

## Branches and pipeline

```
ui-ux ───┐
         ├──► testing ──► main
backend ─┘     (staging)   (production)
```

| Branch | Purpose | Deploys to |
|---|---|---|
| `ui-ux` | Frontend and design work | — |
| `backend` | Backend and database work | — |
| `testing` | `ui-ux` and `backend` merged and tested together | Staging: https://web-staging-0076afd4.up.railway.app (own database, demo mode on) |
| `main` | Production | https://web-production-2f86fa05.up.railway.app |

How a change ships:

1. Push to `ui-ux` or `backend`. CI runs (tests + production build) and a pull request into `testing` opens automatically.
2. Merge it once CI passes. Staging redeploys from `testing`; check the change there.
3. When CI passes on `testing`, a release pull request `testing → main` opens automatically. Merging it deploys to production.

The **Pipeline guard** check rejects pull requests that skip a step (for example `ui-ux → main`).

## Getting started

Requires Node 20+ (24 recommended), pnpm 10 (`corepack enable`) and Docker for a local Postgres.

```bash
pnpm install
cp .env.example apps/web/.env              # add your Clerk keys
docker run -d --name lockd-pg -e POSTGRES_PASSWORD=lockd -p 5432:5432 postgres:17
pnpm --filter web exec prisma migrate deploy
pnpm --filter web db:seed                  # demo data (wipes the local DB)
pnpm dev                                   # http://localhost:3000
```

Sign up at `/signin`. With `DEMO_MODE=true`, `/demo` signs in the demo freelancer (**demo@lockd.app**) or reviewer (**reviewer@lockd.app**) in one tap. To see the client side, open a job's link in a private window.

```bash
pnpm test        # shared + contract tests
pnpm build
```

<details>
<summary><b>Blockchain mode (local chain or Polygon Amoy)</b></summary>

On your computer:

```bash
pnpm chain                     # terminal 1: local blockchain on :8545
pnpm chain:deploy              # terminal 2: deploys and prints the contract addresses
```

In `apps/web/.env` set `ESCROW_MODE="chain"`, paste the two addresses, and set `RELAYER_PRIVATE_KEY` to Hardhat's public test key #0 (in `.env.example`). Then `pnpm --filter web db:reset` and `pnpm dev`. `pnpm chain:fast-forward` moves the chain 8 days ahead to show auto-release.

On Polygon Amoy: create a test-only wallet, fund it from a faucet, set `RELAYER_PRIVATE_KEY` in `packages/contracts/.env`, run `pnpm --filter contracts deploy:amoy`, then point `apps/web/.env` at Amoy (`CHAIN_RPC_URL`, the two addresses, `CHAIN_EXPLORER_URL="https://amoy.polygonscan.com"`).

</details>

<details>
<summary><b>Deployment (Railway)</b></summary>

Production runs on Railway, project **lockd**:

- **web**: built from the root `Dockerfile` on every push to `main`. A volume at `/data` holds uploaded files. On start it runs `prisma migrate deploy`, then `next start`. Health check: `/api/health`.
- **Postgres**: Railway PostgreSQL, reached over the private network (`DATABASE_URL=${{Postgres.DATABASE_URL}}`).
- Variables on **web**: `DATABASE_URL`, `APP_URL`, `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, the `NEXT_PUBLIC_CLERK_*` URLs, `ESCROW_MODE=mock`, `STORAGE_DIR=/data/storage`, `DEMO_MODE=false`, `TIMERS_INTERVAL_MINUTES`, `CRON_SECRET`, `PORT=3000`.
- Schema changes: edit `schema.prisma`, run `pnpm --filter web exec prisma migrate dev --name <change>` locally and commit the new migration; the next deploy applies it.
- Run the container yourself: `docker compose up -d --build` (app + Postgres).

</details>

<details>
<summary><b>Design system (Astryx theme)</b></summary>

The UI is built on [Astryx](https://github.com/meta/astryx) with a Lockd theme (neutral + indigo accent). To change theme colours, edit `apps/web/src/theme/lockdTheme.ts` and rebuild:

```bash
pnpm --filter web exec astryx theme build src/theme/lockdTheme.ts --out src/theme/built/theme.css
```

Design rules: [`apps/web/DESIGN.md`](apps/web/DESIGN.md) · Product context: [`apps/web/PRODUCT.md`](apps/web/PRODUCT.md)

</details>

## Docs

[Product brief](docs/Product_Brief.pdf) · [Build phases](docs/PHASES.md) · [Architecture](docs/ARCHITECTURE.md) · [Pitch demo script](docs/PITCH_DEMO.md)
