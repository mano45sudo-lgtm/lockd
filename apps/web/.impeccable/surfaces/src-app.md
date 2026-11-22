---
version: 1
slug: "src-app"
primary_target: "src/app"
related_targets: []
---

# Lockd app + landing redesign

Scope: every screen in apps/web — landing (/), freelancer app (/app, /jobs/[id], /quotes/new), reviewer (/review), client link (/q/[slug]), sign-in, demo. Mode: Operate (app, client, reviewer); Persuade for the landing page within the same world.
Audience/job: laptop-first freelancers tracking locked money; clients on phones paying by UPI; reviewers deciding disputes.
Craft bar (user-chosen): Stripe Dashboard, Razorpay Dashboard, Vercel.
Constraints: Saas UI (Chakra v3 + @saas-ui/chakra-preset) components; no invented customers, testimonials or numbers; real fee is 1.5%.

## Direction contract
THESIS: Lockd as a calm, money-first SaaS workspace in the class of Stripe, Razorpay and Vercel; the category standard played straight, refusing the consumer-wallet card stack and the old phone-column layout.
OWN-WORLD: White and near-white surfaces, hairline neutral borders, Inter with tabular figures, one indigo accent (Saas UI default) for primary actions and for "Locked" money; green = released, orange = delivered/awaiting, red = dispute; full dark mode.
STORY: The freelancer sees at a glance where all their money is and which job needs them, creates a quote in minutes, and delivers with confidence; the client on a phone understands the offer, trusts the lock, pays and approves.
FIRST VIEWPORT: Left 240px sidebar (logo, Jobs, New quote, Disputes for reviewers, account menu at the bottom); main area: page header "Jobs" with a New quote primary button, a row of three stats (Locked now, Released, Awaiting client), then a jobs table with view tabs (All / Locked / Awaiting client / Closed): client and project, status badge, due date, amount right-aligned.
FORM: canon (category standard), chosen by the user over the roll; seed: 48dc88a6c356214c.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
