# Pitch demo — two phones, 3 minutes

**Setup (10 min before):** server running with `DEMO_MODE=true` (blockchain mode if the chain is up;
mock mode otherwise, see [fallbacks](HACKATHON_PLAN.md#fallbacks)). Open `/demo` on the laptop
→ **Reset demo data**. Phone 1 = freelancer (installed as an app). Phone 2 = client (just a browser).
Turn on notifications on both.

| # | Who | Do | Say |
|---|---|---|---|
| 0 | — | — | "A freelancer finishes an ₹8,000 logo. The client says *will pay tomorrow* — and disappears. Clients found on WhatsApp and Instagram have no protection." |
| 1 | Phone 1 | `/demo` → **Freelancer (Riya)**. Show **Total locked**. | "Riya only starts work on money that's already locked." |
| 2 | Phone 1 | **+ New quote** → client, scope, ₹8,000, lock ₹8,000 → **Create quote link** → **Send on WhatsApp** (or show the QR on `/demo`). | "One link. No app, no sign-up for the client." |
| 3 | Phone 2 | Open the link. Point at **"Your money is held, not sent"**. **Accept quote**. | "Accepting fingerprints the quote — scope can't be argued later." |
| 4 | Phone 1 | Notification: *Quote accepted*. | |
| 5 | Phone 2 | **Lock ₹8,000 with UPI** → **Pay**. | "The money goes into escrow, not to Riya." |
| 6 | Phone 1 | Notification: *🔒 Money locked — you can start*. Show **Verified on-chain**. | "Neither side — not even us — can move it outside the rules." |
| 7 | Phone 1 | **Deliver**: upload an image (or a video). | "Every delivery is watermarked automatically." |
| 8 | Phone 2 | Notification: *Work delivered*. Show the **watermarked preview** + auto-made **invoice**. | "The client sees the work, not the files." |
| 9 | Phone 2 | **Approve & release payment** → originals download. | "Approve → money released → files unlocked. If the client goes quiet, it releases itself after 7 days." |
| 10 | Laptop | Open **Website redesign** (milestone 2 of 3) | "Big jobs: one stage locked at a time." |
| 11 | Laptop | `/demo` → **Reviewer** → open dispute → **Split** | "If something goes wrong, money freezes and a reviewer decides from the quote and the delivery." |
| 12 | — | — | "1–2% per protected job. Quote. Lock. Invoice." |

**If a step fails:** say "the testnet is slow today", switch to the pre-seeded job in the same state
(the `/demo` list has one in every state), and keep going.
