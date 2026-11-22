# Build phases

Goal: a working **early prototype** fast, then harden it for the DeFy'27 hackathon.
Each phase ends in something you can demo. Later phases never block earlier demos.

Key dates (from the brief):

- **15 Dec 2026** – DeFy'27 Round 1 idea submission
- **9–10 Jan 2027** – 24-hour hackathon (if shortlisted)

> ⚠️ **Check the DeFy'27 rules on pre-built code before Round 2.** Many Web3 hackathons
> (e.g. ETHGlobal) only allow public libraries/boilerplate, not project-specific code written
> beforehand. DeFy'25/'26 only say "follow the Code of Conduct". If DeFy'27 has a fresh-code
> rule, treat Phases 1–3 as a *validation prototype* and rebuild the demo during the event
> (this repo's plan, schema and contract interface make that fast). Ask the organisers early.

---

## Phase 0 — Repo & foundations ✅ (22 Nov 2026)

- pnpm monorepo: `apps/web` (Next.js PWA), `packages/contracts` (Hardhat), `packages/shared`
- Prisma schema for all core entities (Freelancer, Client, Quote, Deal, Milestone, Invoice, Dispute)
- Job state machine, money-in-paise helpers, quote fingerprint (hash), ghosting-rule helper — with tests
- `EscrowService` interface + in-memory `MockEscrow` so the app is built before the contract exists
- `LockdEscrow.sol` interface skeleton + `MockINR` token, deploy script, Amoy network config
- CI: typecheck, shared tests, contract tests, web build

## Phase 1 — Clickable off-chain prototype ✅ (22 Nov 2026)

The full happy path end-to-end with a database and the mock escrow. **This is the "early prototype".**

- [x] Simple freelancer sign-in (name + email, no password — prototype only)
- [x] **New quote** screen: client, project, scope, price, deadline, revisions, lock amount; live ghosting-rule hints (partial-lock warning, fee)
- [x] Shareable client link `/q/[slug]` (copy / WhatsApp) + status tracking: sent → viewed → accepted / expired (14 days)
- [x] Client **Accept** → quote fingerprint (SHA-256 + timestamp) saved
- [x] **Simulated UPI** pay screen → `MockEscrow.fund` → status "Locked"
- [x] **Jobs** dashboard: total locked, released so far, jobs with status tags
- [x] **Deliver**: upload files and/or a link → invoice auto-generated from the quote
- [x] **Auto-watermark (always on):** images (downscaled + tiled text) and PDFs get watermarked previews; originals are private, fingerprinted at delivery, and unlock for the client only after release
- [x] Client **Approve** → "Released" (pays any unlocked balance); quote + invoice PDFs (pdf-lib)
- [x] 7-day **auto-release** after delivery (checked whenever a job is read)
- [x] Seed script with a demo freelancer + jobs in 4 states

Verified end to end in the browser on a phone-sized screen, including access rules
(client gets 403 on originals before release, strangers get 404).

**Known prototype limits** (fixed in later phases):
sign-in has no password/OTP; files are on local disk; the auto-release timer runs when a job
is opened, not on a schedule; UPI is simulated; video/Word files get no preview (hidden until release).

Next: record a 60-second walkthrough for the Round 1 submission.

## Phase 2 — Real smart-contract escrow (target: 20 Dec)

Swap the mock for the chain without changing the UI (`ESCROW_MODE=chain`).

- [ ] Implement `LockdEscrow`: createDeal, fund, markDelivered, approve, autoRelease (7 days), raiseDispute, resolveDispute, refund
- [ ] Full Hardhat tests incl. time travel for auto-release and access control
- [ ] `ChainEscrow` adapter (viem or ethers) using a server **relayer wallet** — users never see crypto
- [ ] Simulated UPI → backend mints `MockINR` → funds the deal on-chain
- [ ] Store quote hash on-chain at acceptance; show "Verified on-chain" link to the explorer
- [ ] Auto-release job (cron / route hit on page load) calling `autoRelease` for expired deals
- [ ] Deploy to local Hardhat node, then **Polygon Amoy** (chainId 80002)

## Phase 3 — Disputes & the ghosting rule (target: 31 Dec)

- [ ] Dispute button (either side) → freeze funds; evidence text/link
- [ ] Arbiter page (appointed reviewer) → release / refund / split
- [ ] Partial-lock warning ("₹4,000 is not protected")
- [ ] Milestones for jobs over ~₹10,000 (lock one stage at a time)
- [ ] Watermarked previews for video (ffmpeg) and Word documents (convert to PDF)

## Phase 4 — Demo hardening (target: 8 Jan)

- [ ] PWA install (icons, offline shell), mobile polish of the client link
- [ ] Deploy web (Vercel or similar) + contracts on Amoy; env per environment
- [ ] Web push notification: "Money locked" / "Released"
- [ ] One-click demo reset + scripted pitch flow (freelancer phone + client phone)
- [ ] Hackathon-day task split and fallback plan (mock mode if the testnet is down)

## Phase 5 — After the hackathon

Pilot with 20–30 student freelancers. Real UPI via a licensed partner or stablecoin on-ramp
(needs legal advice), Postgres, email/WhatsApp notifications, reputation record, native app.

---

## Ownership (from the brief's team roles)

| Area | Owner |
|---|---|
| `packages/contracts`, on-ramp research | Smart contract dev |
| `apps/web`, PDFs, notifications | Full-stack dev |
| Screens, "Locked" trust copy | Design & product |
| Interviews, pricing test, pitch | Business & validation |
