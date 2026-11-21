# Architecture

```
 Freelancer (PWA)            Client (public link, no login)
        │                              │
        └──────────── apps/web (Next.js) ─────────────┐
                 │  route handlers / server actions    │
                 │                                     │
          Prisma (SQLite → Postgres)        EscrowService
                                             ├─ MockEscrow   (Phase 1)
                                             └─ ChainEscrow  (Phase 2) ──► QuoteLockEscrow.sol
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

## Job states

`DRAFT → SENT → (VIEWED) → ACCEPTED → FUNDED → DELIVERED → RELEASED`
Side paths: `EXPIRED`, `AUTO_RELEASED` (7 days of silence after delivery), `DISPUTED → RESOLVED | REFUNDED`.
Source of truth: [`packages/shared/src/jobState.ts`](../packages/shared/src/jobState.ts).

## Open questions (from the brief)

- How rupees become on-chain value (licensed partner vs stablecoin-only). Demo simulates UPI.
- Who resolves disputes. Demo uses an appointed arbiter address.
