# Architecture

```
 Freelancer (PWA)            Client (public link, no login)
        │                              │
        └──────────── apps/web (Next.js) ─────────────┐
                 │  route handlers / server actions    │
                 │                                     │
          Prisma (SQLite → Postgres)        EscrowService
                                             ├─ MockEscrow   (Phase 1)
                                             └─ ChainEscrow  (Phase 2) ──► LockdEscrow.sol
                                                    relayer wallet          + MockINR (demo rupee)
                                                                            on Hardhat / Polygon Amoy
```

## Decisions

| Decision | Why |
|---|---|
| One Next.js app for freelancer + client | Brief: "same codebase, public link page". One deploy. |
| Money as integer **paise** everywhere | No float errors. `MockINR` has 2 decimals so 1 token unit = 1 paisa. |
| `EscrowService` interface + mock | UI work starts on day one; contract swaps in behind a flag. |
| Server **relayer wallet** | Users never see crypto. After (simulated) UPI, the backend funds the contract. |
| Quote fingerprint = sha256 of canonical JSON | Deterministic, fits `bytes32`, verifiable by anyone with the quote. |
| Hardhat 2 + OpenZeppelin 5 | Mature tooling, easy local chain, works on Windows. |
| SQLite for prototype | Zero setup. Change the Prisma provider for the pilot. |
| All job changes in `lib/jobs.ts` | One place enforces the state machine, escrow calls and timers. Pages and actions only call it. |
| Job status on `Quote.status` | One source of truth; the `Deal` holds escrow facts (amount, tx refs, dates). |
| Lazy timers | Quote expiry and 7-day auto-release are applied whenever a job is read. Phase 4 adds a scheduled job so it also happens with nobody looking. |
| Escrow call first, then DB | The contract transaction runs before the database records the new state, so the app never shows "Locked" for money that isn't. |
| Deal remembers its escrow mode | `Deal.escrowMode` is set at acceptance; switching `ESCROW_MODE` affects only new deals. |
| Contract clock decides auto-release | The app asks `releasableAt` and the latest block time before calling `autoRelease`; a page view never fails because of the chain. |
| Operator-only writes, arbiter-only resolution | The server wallet can create, fund, deliver, approve and freeze deals, but can only ever pay the deal's fixed payee/payer/fee recipient, and cannot resolve disputes. |
| One escrow deal per stage | Milestone jobs have a `Deal` per stage (`stageIndex`); `Quote.currentStage` points at the active one and `job.deal` is that stage's deal. Each stage locks, delivers, releases and invoices on its own. |
| Disputes end the job | A dispute freezes the current stage's deal; the reviewer's decision (`resolveDispute`) pays out and closes the job. File access after a dispute follows the reviewer's "release files" choice. |
| Previews by type | Images (sharp), PDFs (pdf-lib), Word `.docx` (mammoth text → PDF), video (ffmpeg 480p with burned-in tile). Anything else stays hidden until release. |
| Timers run twice over | `instrumentation.ts` checks every few minutes on long-running servers; `/api/cron/auto-release` lets an external scheduler do it (serverless). Reading a job still applies them too. |
| Notifications never block money | Push sends are fire-and-forget after the state change; dead subscriptions are removed. |
| Service worker never caches pages | Only the offline screen and icons are cached, so a phone can never show stale "Locked"/"Released" state. |
| One container, one volume | SQLite + uploads under `/data`; the schema is applied at start. Moving to Postgres + object storage is the step before serverless hosting or multiple instances. |
| Always-on auto-watermark | Every delivery: original stored privately + SHA-256 recorded; images/PDFs get a watermarked preview (`lib/watermark.ts`). The client sees previews; originals unlock only after release. |
| Link = client access | The client link's random slug is the client's key (no login). File and invoice routes check: owner cookie, or matching slug, plus job state. |
| Private file storage behind routes | `lib/storage.ts` (local disk now, S3/R2 later). Files are never served directly. |

## Main code paths

| What | Where |
|---|---|
| Job rules (create, view, accept, lock, deliver, approve, timers) | `apps/web/src/lib/jobs.ts` |
| Server actions used by forms | `apps/web/src/app/actions.ts` |
| Freelancer screens | `app/page.tsx` (Jobs), `app/quotes/new`, `app/jobs/[id]` |
| Client link | `app/q/[id]` |
| Escrow contract + tests | `packages/contracts/contracts/LockdEscrow.sol`, `packages/contracts/test/LockdEscrow.test.ts` |
| App ↔ contract | `apps/web/src/lib/escrow/chain.ts` (ChainEscrow), `mock.ts`, `index.ts` |
| On-chain proof UI | `apps/web/src/components/OnchainProof.tsx` |
| Disputes + reviewer | `apps/web/src/components/Dispute*.tsx`, `apps/web/src/app/review/`, `apps/web/src/lib/review.ts` |
| Milestones list | `apps/web/src/components/Stages.tsx` |
| Files / PDFs | `app/api/files/[id]`, `app/api/invoices/[id]/pdf`, `app/api/quotes/[slug]/pdf`, `lib/pdf.ts` |

## Job states

`DRAFT → SENT → (VIEWED) → ACCEPTED → FUNDED → DELIVERED → RELEASED`
Side paths: `EXPIRED`, `AUTO_RELEASED` (7 days of silence after delivery), `DISPUTED → RESOLVED | REFUNDED`.
Source of truth: [`packages/shared/src/jobState.ts`](../packages/shared/src/jobState.ts).

## Open questions (from the brief)

- How rupees become on-chain value (licensed partner vs stablecoin-only). Demo simulates UPI.
- Who resolves disputes. Demo uses an appointed arbiter address.
