# Hackathon day plan (DeFy'27, 9–10 Jan 2027)

> ⚠️ **First, check the fresh-code rule.** If DeFy'27 only allows code written during the event,
> this repo is the validation prototype: rebuild from the plan, schema and contract interface at the
> event, and say so in the submission. Ask the organisers before the event, in writing.

## Before the event

- [ ] Amoy deployment done and funded ([#13](https://github.com/mano45sudo-lgtm/lockd/issues/13)); relayer has spare test POL
- [ ] App hosted (container + persistent disk) with `DEMO_MODE=true`, VAPID keys, `CRON_SECRET`
- [ ] Both demo phones: app installed, notifications allowed, battery saver off
- [ ] Rehearse [the pitch](PITCH_DEMO.md) 3× with a timer; record a backup video of the full flow
- [ ] Freelancer interview numbers ready (the brief's "evidence still needed")

## 24-hour task split (team of 4)

| Hours | Smart contract | Full-stack | Design & product | Business |
|---|---|---|---|---|
| 0–2 | Deploy to Amoy, check explorer links | Deploy app, env, smoke test | Pick 1 hero screen to polish | Problem slide, interview quotes |
| 2–8 | Hardening: events, gas checks, re-run tests | Event-specific feature or track requirement | Client-link copy ("held, not sent"), icons | Pricing slide, competitor slide (Refrens, escrow tools) |
| 8–14 | Sleep in shifts | Sleep in shifts | Sleep in shifts | Sleep in shifts |
| 14–20 | Explain on-chain proof for judges | Bug fixes only after hour 16 | Pitch deck visuals | Script + Q&A prep |
| 20–24 | Freeze. Backup deployment check | Freeze. `/demo` reset + rehearsal | Rehearsal | Rehearsal, submit |

**Rule:** no new features after hour 16. Only fixes.

## Fallbacks

| If… | Then |
|---|---|
| Amoy is slow or down | Set `ESCROW_MODE="mock"` and restart. The whole flow works without a chain; show a pre-recorded on-chain run + explorer links. Deals created on-chain keep working when the chain is back. |
| Hosting is down | Run locally: `pnpm --filter web build && pnpm --filter web start` on the laptop, phones on the same Wi-Fi via the laptop's IP (leave `APP_URL` empty). |
| Venue Wi-Fi is bad | Laptop hotspot for both phones. |
| Push notifications don't arrive | Keep the other phone's screen visible; the app updates on refresh anyway. |
| A form breaks mid-demo | `/demo` has a seeded job in every state — jump to the next step's state. |
| Everything fails | Play the backup video, then take questions. |

## Judges' likely questions

- **"Why blockchain, not a database?"** Neither side, nor Lockd, can take the money or change the rules; the quote fingerprint and every step are publicly verifiable.
- **"How do rupees get on-chain?"** Demo simulates UPI. For launch: a licensed partner (bank escrow, with the contract as the rulebook and record) or a regulated on-ramp. Legal advice before launch.
- **"Who decides disputes?"** An appointed reviewer using the fingerprinted quote and delivery; on-chain only the arbiter key can split funds.
- **"What stops the client stealing the work?"** Watermarked previews only, originals after release.
- **"Competition?"** Refrens has escrow + invoicing; we add a no-login client link, auto-release, fingerprinted scope, auto-watermark and a lower fee.
