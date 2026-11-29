# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Freelancers (primary):** Indian students and early-career freelancers (designers, video editors, developers, writers) who find their own clients on Instagram, WhatsApp, LinkedIn or by referral. They run Lockd **mostly on a laptop** while quoting, delivering and tracking money, and check it on a phone in between. Their job: get a client to commit, deliver without fear of being ghosted, and get paid with a proper invoice.
- **Clients:** small businesses and individuals who receive a quote link, usually on WhatsApp, and open it **on a phone** with no account. Their job: understand the offer, trust that the money is safe until the work arrives, pay by UPI, approve.
- **Reviewers:** Lockd staff who settle disputes from a queue (`/review`), on a laptop.

## Product Purpose

Lockd turns a freelance quote into a protected deal: the freelancer sends a quote link, the client accepts and pays by UPI, the money is **locked** until delivery, the client approves (or the money auto-releases after 7 days of silence), and an invoice is generated automatically. Success: freelancers stop getting ghosted after delivering, and clients stop paying up front for work that never arrives.

## Positioning

Escrow built for self-sourced freelance work in India: no marketplace, no bidding, the freelancer brings their own client. The "locked" money is recorded on a smart contract (quote fingerprint, lock, delivery, release), and every delivery is auto-watermarked so the client sees previews until the money is released. Fiverr and Upwork protect work found on their marketplaces; Lockd protects the deals a freelancer finds themselves.

## Operating Context

- Freelancer flow: sign in → New quote (client, scope, price, deadline, revisions, lock amount, one payment or 2–10 milestones) → share link (copy / WhatsApp) → watch status (sent → viewed → accepted → locked → delivered → released) → deliver files/link → invoice PDF.
- Client flow (`/q/[slug]`, no login): read quote → accept → simulated UPI pay → see "Locked" → preview watermarked delivery → approve or raise a dispute → download originals and invoice after release.
- Disputes: either side raises one while money is locked; the other side replies once; a reviewer decides release / refund / split and whether the client gets the files.
- Installable PWA with push notifications; 7-day auto-release runs on a timer.
- Demo mode (`/demo`) for hackathon pitches: reset data, one-tap sign-in, QR per client link.

## Capabilities and Constraints

- Money is shown in rupees (₹, Indian digit grouping); stored in paise.
- Status vocabulary is fixed in `@lockd/shared` (`STATUS_LABEL`): FUNDED displays as **"Locked"**.
- UPI payment is simulated in the prototype; sign-in has no password/OTP (prototype only). Real UPI is undecided (needs a licensed partner).
- Stack: Next.js 16 App Router (server components + server actions), Saas UI (Chakra UI v3 + `@saas-ui/chakra-preset`) for components, next-themes colour mode. Tailwind is being phased out.
- Escrow runs in mock or chain mode; on-chain proof links only appear in chain mode.
- A public landing page is to be added at `/`; the freelancer dashboard moves to `/app`.

## Brand Commitments

- Name **Lockd** stays.
- The **lock / "money is locked"** idea is the product's core signal and stays.
- Colours, type, and the app icon are free to change (confirmed by the user, 22 Nov 2026).

## Evidence on Hand

- Product brief: `docs/Product_Brief.pdf`.
- Demo seed data (synthetic): freelancer demo@lockd.app, 6 jobs including a milestone job and a dispute (`src/lib/demo.ts`).
- No real customers, testimonials, usage numbers, pricing tiers or press exist yet. Do not invent them. The platform fee is 10% (1000 bps) of released money; that figure is real.

## Product Principles

1. **Money state is never ambiguous.** Locked, released, refunded: every screen says where the money is, right now.
2. **The client needs zero setup.** A phone, a link, UPI. Nothing to install or sign up for.
3. **Proof over promises.** Fingerprints, timelines, watermarks and on-chain records are shown, not just claimed.
4. **Freelancer time is the scarce resource.** Quoting and delivering should take minutes on a laptop.

## Accessibility & Inclusion

Clients open links on low-to-mid-range Android phones, often on mobile data; the client page must stay light and readable in bright light. English UI for now; amounts and dates in Indian formats (en-IN).
