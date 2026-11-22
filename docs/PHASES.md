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

## Phase 2 — Real smart-contract escrow ✅ (22 Nov 2026, Amoy deploy pending)

Swap the mock for the chain without changing the UI (`ESCROW_MODE=chain`).

- [x] `LockdEscrow`: createDeal (quote fingerprint + timestamp on-chain), fund, markDelivered, approve, autoRelease (7 days, anyone can call), raiseDispute (freeze), resolveDispute (arbiter split; full refund = split of 0)
- [x] 15 Hardhat tests: access control, state rules, balances, fee, time travel, disputes
- [x] `ChainEscrow` adapter (ethers v6) using a server **relayer wallet** — users never see crypto; transactions serialised with a nonce manager
- [x] Simulated UPI → server mints `MockINR` → funds the deal on-chain
- [x] "Verified on-chain" panel (quote record, lock, delivery, release) with explorer links; on-chain refs in the invoice PDF
- [x] Auto-release on page load, checked against the contract's own clock
- [x] Each deal remembers its escrow mode, so switching modes never strands deals
- [x] Deployed and verified end to end on a local Hardhat chain
- [ ] **Deploy to Polygon Amoy** (chainId 80002) — needs a funded testnet wallet ([issue #13](https://github.com/mano45sudo-lgtm/lockd/issues/13))

**Known limits:** the relayer key sits in `.env` (production: cloud KMS or managed signer); the
operator approves on the client's behalf (the client's tap in the app is the authorisation);
released money goes to a Lockd payout address unless the freelancer has a wallet; auto-release still
needs someone to open the job (Phase 4: scheduled job).

## Phase 3 — Disputes & the ghosting rule ✅ (22 Nov 2026)

- [x] **Disputes:** either side can raise one while money is locked (before or after delivery) with a reason, details and an evidence link. The money freezes on-chain and auto-release stops; delivery is blocked. The other side can reply once.
- [x] **Reviewer page** (`/review`, emails in `ARBITER_EMAILS`): the accepted quote and fingerprint, the delivery (originals + SHA-256), both sides' messages, on-chain proof and timeline. Decide release / refund / split (fee only on the freelancer's share) and whether the client gets the originals. Paid out on-chain by the arbiter key.
- [x] Partial-lock warning ("₹4,000 is not protected") — done in Phase 1
- [x] **Milestones:** "One payment" or 2–10 milestones that must add up to the price; the fingerprint covers the stages. Each stage is its own escrow deal (lock → deliver → approve/auto-release → invoice), so the client never has more than one stage at risk.
- [x] **Watermarked previews** for video (480p, watermark burned in, ffmpeg) and Word `.docx` (text laid out into a watermarked PDF). Upload limit 50 MB per file.

Verified end to end on a local chain through the browser: a two-milestone job (Word file, then video)
locked, delivered, approved and released stage by stage; a client-raised dispute with the
freelancer's reply; two reviewer decisions (split, full release with files). Database and contract
agree on all 8 deals; the contract balance equals the locked deals; client file access was checked
per stage with no login.

**Known limits:** a dispute ends the job (later milestones are not offered); reviewers are a
prototype email list, not a role with its own login; the Word preview keeps text only (no layout or
images); `.doc` (old Word) and other types still have no preview (hidden until release); videos over
~3 minutes of processing get no preview.

## Phase 4 — Demo hardening ✅ (22 Nov 2026, hosting + Amoy pending)

- [x] **Installable app:** icons (incl. maskable + Apple), manifest with a "New quote" shortcut, service worker with an offline screen (pages are never cached, so money state is always fresh), safe-area layout for notched phones
- [x] **Scheduled auto-release + quote expiry:** a background check every `TIMERS_INTERVAL_MINUTES` on long-running servers, plus `/api/cron/auto-release` (Bearer `CRON_SECRET`) for external schedulers
- [x] **Push notifications** (Web Push / VAPID, no third-party account): freelancer and client, for quote opened/accepted, locked, delivered, released/auto-released, next milestone, dispute raised/decided
- [x] **Demo tools:** `/demo` (only with `DEMO_MODE=true`) — reset, one-tap sign-in, QR per client link; [pitch script](PITCH_DEMO.md); [hackathon-day plan](HACKATHON_PLAN.md) with fallbacks
- [x] **Deploy-ready container:** `Dockerfile` + `docker-compose.yml` (persistent `/data` volume for SQLite + uploads, schema applied at start, health check)
- [ ] **Container build not yet tested** — Docker Desktop's engine didn't start on this machine ([#22](https://github.com/mano45sudo-lgtm/lockd/issues/22))
- [ ] **Host it** — needs an account on a container host with a persistent disk (Railway, Render, Fly.io or a VPS). Vercel isn't a fit until Postgres + cloud storage
- [ ] **Contracts on Amoy** — needs a funded testnet wallet ([#13](https://github.com/mano45sudo-lgtm/lockd/issues/13))

Verified on a local production build: app files and icons served; cron URL refuses missing/wrong
secrets; the background timer auto-released a back-dated delivery and expired a stale quote with no
page open; push sign-up refuses anonymous and non-HTTPS subscriptions; encrypted pushes reached a
local test push service and a "gone" subscription was removed; `/demo` renders a QR per job.
Not verified: notification delivery to a real phone (needs a real device and the hosted HTTPS app).

## Phase 4.5 — SaaS redesign ✅ (22 Nov 2026)

The prototype's phone-column screens were replaced with a proper SaaS product look.

- [x] **Saas UI** (Chakra UI v3 + `@saas-ui/chakra-preset`) set up with the Saas UI CLI; Tailwind removed
- [x] **Landing page** at `/` (how it works, for freelancers / for clients, proof, pricing: 1.5%); the dashboard moved to `/app`
- [x] **App shell:** sidebar (Jobs, New quote, Disputes for reviewers, Demo controls), account menu with dark mode and sign-out; drawer on phones
- [x] **Jobs dashboard:** locked / released / awaiting-client totals, jobs table with views and a "next step" column
- [x] **Job page:** five-step deal progress, two columns (actions and delivery on the left; quote, invoice, client link and on-chain proof on the right), drag-and-drop delivery upload
- [x] **New quote:** sectioned form with a live summary (locked amount, fee, protection warnings)
- [x] **Client page:** phone-first card with the amount, progress and one main action per state
- [x] **Reviewer:** disputes table and a case page with a sticky decision panel
- [x] Design direction chosen with the impeccable design skill (category standard; quality bar: Stripe, Razorpay, Vercel), written down in `apps/web/DESIGN.md`

Verified in the browser on desktop (1440 px) and phone (375 px): create quote → accept → lock → deliver (file upload) → watermarked preview, the reviewer decision screen, dark mode, and no hydration errors in the production build.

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
