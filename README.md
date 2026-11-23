# Lockd

**Get paid for the work you find yourself.** Lockd holds your client's money until the work is
done: send a quote link, the client locks the payment by UPI, you deliver, they approve (or it
auto-releases after 7 days), and the invoice is made for you.

## Branches

| Branch | What it is |
|---|---|
| `main` | **The public waitlist site.** One page with the waitlist form; deployed to Cloudflare. No product code: old product URLs (`/app`, `/q/…`, `/review`, …) redirect to the waitlist. |
| `product` | **The full product**, kept safe: freelancer dashboard, quotes, UPI lock (simulated), smart-contract escrow, disputes, watermarking, invoices, demo tools, Docker setup, contracts and docs. Nothing from it is merged into `main` until we decide to launch. |

## Waitlist

- Page: `apps/web/src/app/page.tsx`, form + server action in `apps/web/src/app/waitlist/`.
- Each signup is written as a row in a Google Sheet (download as Excel any time):
  time, name, email, "I am a", what would make Lockd better, UTM source/medium/campaign, the page they came
  from, country, city, device. One row per email. Setup: [`docs/waitlist/SETUP.md`](docs/waitlist/SETUP.md).
- Spam protection: a hidden trap field and a minimum time on the page.

## Run locally

Requires Node 20+ (24 recommended) and pnpm 10.

```bash
pnpm install
cp .env.example apps/web/.env.local   # optional: connect a real sheet
pnpm dev                              # http://localhost:3000
```

Without a sheet connected, `pnpm dev` accepts signups and prints them to the terminal.

## Deploy (Cloudflare Workers)

Built with the OpenNext Cloudflare adapter (`apps/web/open-next.config.ts`, `apps/web/wrangler.jsonc`).

```bash
cd apps/web
npx wrangler login                          # once, in your browser
npx wrangler secret put WAITLIST_WEBHOOK_URL
npx wrangler secret put WAITLIST_SECRET
pnpm deploy                                 # builds and deploys the "join" Worker (join.lockdd.workers.dev)
```

`pnpm preview` runs the same Worker locally (put the two values in `apps/web/.dev.vars`).
`.npmrc` uses `node-linker=hoisted` so the Cloudflare build also works on Windows.
