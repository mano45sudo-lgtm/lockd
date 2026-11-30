import Image from "next/image";
import NextLink from "next/link";
import { PLATFORM_FEE_BPS, feeFor, formatINR } from "@lockd/shared";
import { ArrowRight, BadgeCheck, Droplets, Fingerprint, Layers, Link2, Lock, ReceiptText, Smartphone, Timer, BellRing } from "lucide-react";
import { display, text } from "@/components/landing/fonts";
import "@/components/landing/landing.css";

export const metadata = { title: { absolute: "Lockd — get paid for the work you find yourself" } };

const FEE = `${PLATFORM_FEE_BPS / 100}%`;
const JOB = 10_000_00; // ₹10,000 in paise, the example job used across the page
const CUT = feeFor(JOB);

/** Mascot poses cut from the character sheet (public/landing), with their pixel sizes. */
const POSE = {
  phone: [390, 462],
  sparkle: [458, 514],
  run: [462, 454],
  jump: [530, 476],
  sleep: [410, 406],
  cry: [466, 392],
  nervous: [390, 466],
  popcorn: [498, 404],
  heart: [424, 464],
  question: [450, 492],
  peek: [280, 426],
} as const;

function Pose({ name, className, alt = "" }: { name: keyof typeof POSE; className?: string; alt?: string }) {
  const [w, h] = POSE[name];
  return <Image src={`/landing/${name}.webp`} alt={alt} width={w} height={h} className={className} sizes="240px" />;
}

const WEEK = [
  { pose: "phone", when: "Mon 10:02", chip: { icon: Link2, label: "Quote sent" }, text: "You send one quote link on WhatsApp. Line items, GST and terms are inside." },
  { pose: "sparkle", when: "Mon 10:40", chip: { icon: Lock, label: `${formatINR(JOB)} locked`, tone: "lock" }, text: "Your client accepts and pays by UPI. Lockd holds it. Not you, not them." },
  { pose: "run", when: "Fri 18:15", chip: { icon: Droplets, label: "Watermarked" }, text: "You deliver. They see watermarked previews, never the clean files." },
  { pose: "jump", when: "Fri 18:30", chip: { icon: BadgeCheck, label: "Paid + invoiced", tone: "paid" }, text: "They approve. Money released, originals unlocked, GST invoice made." },
  { pose: "sleep", when: "Day 7", chip: { icon: Timer, label: "Auto-released" }, text: "Or they go quiet. A week after delivery it's released to you anyway." },
] as const;

const DETAILS = [
  { icon: ReceiptText, k: "GST invoices", v: "with GSTINs and place of supply, made the moment you're paid." },
  { icon: Layers, k: "Milestones", v: "for big jobs: two to ten stages, each locked before it starts." },
  { icon: Droplets, k: "Watermarks", v: "on images, PDFs, Word files and video until the money moves." },
  { icon: Fingerprint, k: "Fingerprints", v: "on the accepted quote and every file. Nobody remembers it differently." },
  { icon: Smartphone, k: "No app for clients.", v: "The link opens in any phone browser." },
  { icon: BellRing, k: "Alerts", v: "when they open, accept, pay and approve." },
];

const FAQ = [
  { q: "Does my client need to sign up?", a: "No. They tap your link, read the quote, accept and pay by UPI. That's the whole client side." },
  { q: "What if they never reply after I deliver?", a: "Then the clock does the chasing. Seven days after delivery the money is released to you, invoice included." },
  { q: "Can they just screenshot the work?", a: "They can screenshot a watermark. The clean originals unlock only when the money is released." },
  { q: "What if we disagree?", a: "Either of you can freeze the money. A Lockd reviewer reads the quote, looks at the delivery, hears both sides once, and releases, refunds or splits." },
  { q: "Is real money moving today?", a: "Not yet. The UPI step is simulated while we set up a licensed escrow partner. Everything around it works." },
];

export default function LandingPage() {
  return (
    <main className={`lk ${display.variable} ${text.variable}`}>
      {/* ---------- Hero: the product on a phone, the mascot standing in front of it ---------- */}
      <section className="lk-hero" id="top">
        <header className="lk-bar">
          <NextLink href="/" className="lk-logo" aria-label="Lockd home">
            <Lock size={18} strokeWidth={2.25} aria-hidden />
            lockd
          </NextLink>
          <nav className="lk-nav" aria-label="Sections">
            <a href="#week">How it works</a>
            <a href="#clients">For clients</a>
            <a href="#pricing">Pricing</a>
            <a href="#faq">FAQ</a>
          </nav>
          <NextLink href="/app" className="lk-btn lk-btn-ink">
            Open dashboard
          </NextLink>
        </header>

        <div className="lk-hero-body">
          <div className="lk-hero-copy">
            <h1 className="lk-h1">
              Lock the money.
              <br />
              <em>Then</em> do the work.
            </h1>
            <p className="lk-lede">
              Lockd holds your client&apos;s payment from the moment they say yes. You deliver, they approve, it&apos;s yours. &ldquo;I&apos;ll pay next week&rdquo; stops being your problem.
            </p>
            <div className="lk-actions">
              <NextLink href="/app" className="lk-btn lk-btn-primary">
                Send a quote <ArrowRight size={16} aria-hidden />
              </NextLink>
              <span className="lk-fee">{FEE} fee, only when you&apos;re paid</span>
            </div>
          </div>

          <div className="lk-stage" aria-label="The client's view of a locked job, with the Lockd mascot">
            <div className="lk-phone">
              <Image src="/landing/phone-locked.webp" alt="Client's phone: ₹10,000 locked for Cafe menu + Instagram posts" width={585} height={880} priority sizes="(min-width: 1024px) 300px, 56vw" />
            </div>
            <div className="lk-hero-mascot">
              <p className="lk-bubble">
                Money&apos;s locked.
                <br />
                Go make something good.
              </p>
              <Image src="/mascot.webp" alt="Lockd's mascot, a fluffy blue monster, waving" width={775} height={800} priority sizes="(min-width: 1024px) 420px, 60vw" />
            </div>
          </div>
        </div>
      </section>

      {/* ---------- The problem, as the chat everyone has had ---------- */}
      <section className="lk-sec lk-ghost">
        <div className="lk-chat-wrap">
          <div className="lk-chat" aria-label="A chat where the client stops replying">
            <p className="lk-msg them">Love it!! Sending the payment tonight</p>
            <p className="lk-msg me">Thank you! Final files are in the drive</p>
            <p className="lk-gap">4 days later</p>
            <p className="lk-msg me">Hi! Just checking on the payment?</p>
            <p className="lk-seen">Seen</p>
            <p className="lk-msg me">Hi again, following up on the invoice</p>
            <p className="lk-seen">Seen</p>
          </div>
          <Pose name="cry" className="lk-chat-cry" />
        </div>
        <div className="lk-ghost-copy">
          <h2 className="lk-h2">You&apos;ve had this chat.</h2>
          <p className="lk-body">
            You did the work. They loved it. Then: seen, no reply. Lockd exists so the money is settled before your files ever leave your laptop.
          </p>
        </div>
      </section>

      {/* ---------- How it works: one week, as a strip of panels ---------- */}
      <section className="lk-sec" id="week">
        <h2 className="lk-h2">The same job, with Lockd.</h2>
        <ol className="lk-strip">
          {WEEK.map((s) => {
            const Icon = s.chip.icon;
            return (
              <li key={s.when} className="lk-panel">
                <span className="lk-panel-art">
                  <Pose name={s.pose} />
                </span>
                <span className="lk-when">{s.when}</span>
                <span className={`lk-chip ${"tone" in s.chip ? `is-${s.chip.tone}` : ""}`}>
                  <Icon size={14} strokeWidth={2.25} aria-hidden /> {s.chip.label}
                </span>
                <span className="lk-panel-text">{s.text}</span>
              </li>
            );
          })}
        </ol>
      </section>

      {/* ---------- The client's side, as a money flow ---------- */}
      <section className="lk-sec lk-clients" id="clients">
        <div className="lk-clients-head">
          <Pose name="nervous" className="lk-clients-art" />
          <div className="lk-stack">
            <h2 className="lk-h2">Paying a stranger up front is scary too.</h2>
            <p className="lk-body">If you&apos;re the client, your money never goes straight to the freelancer. It waits with Lockd until you&apos;ve seen the work.</p>
          </div>
        </div>
        <ol className="lk-flow" aria-label="Where the client's money goes">
          <li>
            <span className="lk-flow-node">
              <Smartphone size={22} aria-hidden />
            </span>
            <strong>You pay {formatINR(JOB)}</strong>
            <span>by UPI, from the quote link</span>
          </li>
          <li className="is-vault">
            <span className="lk-flow-node">
              <Lock size={26} aria-hidden />
            </span>
            <strong>Lockd holds it</strong>
            <span>The freelancer can see it&apos;s there. Nobody can touch it.</span>
          </li>
          <li>
            <span className="lk-flow-node">
              <BadgeCheck size={22} aria-hidden />
            </span>
            <strong>You approve, it moves</strong>
            <span>Something off? Freeze it, and a reviewer decides.</span>
          </li>
        </ol>
      </section>

      {/* ---------- The details, with the mascot watching ---------- */}
      <section className="lk-sec lk-details-sec">
        <div className="lk-stack">
          <h2 className="lk-h2">You sit back. Lockd does the boring parts.</h2>
          <Pose name="popcorn" className="lk-popcorn" />
        </div>
        <ul className="lk-details">
          {DETAILS.map(({ icon: Icon, k, v }) => (
            <li key={k}>
              <Icon size={18} strokeWidth={2} className="lk-d-icon" aria-hidden />
              <span>
                <strong>{k}</strong> {v}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------- Pricing, as a receipt ---------- */}
      <section className="lk-sec lk-pricing" id="pricing">
        <div className="lk-stack">
          <h2 className="lk-h2">
            {FEE}, only when
            <br />
            you get paid.
          </h2>
          <p className="lk-body">No plans, no per-quote charges. If the money never reaches you, we don&apos;t earn either.</p>
        </div>
        <div className="lk-receipt-wrap">
          <Pose name="heart" className="lk-receipt-art" />
          <dl className="lk-receipt" aria-label="Example: a ₹10,000 job">
            <div>
              <dt>Client locks</dt>
              <dd>{formatINR(JOB)}</dd>
            </div>
            <div>
              <dt>Lockd fee ({FEE})</dt>
              <dd>− {formatINR(CUT)}</dd>
            </div>
            <div className="is-total">
              <dt>You receive</dt>
              <dd>{formatINR(JOB - CUT)}</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="lk-sec lk-faq-sec" id="faq">
        <div className="lk-faq-head">
          <h2 className="lk-h2">Fair questions.</h2>
          <Pose name="question" className="lk-faq-art" />
        </div>
        <div className="lk-faq">
          {FAQ.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ---------- Closing: the mascot peeks out from behind the card ---------- */}
      <section className="lk-end">
        <div className="lk-end-inner">
          <div className="lk-end-card">
            <h2 className="lk-h2">Your next client is one link away.</h2>
            <NextLink href="/app" className="lk-btn lk-btn-primary">
              Send a quote <ArrowRight size={16} aria-hidden />
            </NextLink>
          </div>
          <Pose name="peek" className="lk-end-peek" />
        </div>
      </section>

      <footer className="lk-foot">
        <span className="lk-logo">
          <Lock size={16} strokeWidth={2.25} aria-hidden /> lockd
        </span>
        <span className="lk-foot-links">
          <NextLink href="/signin">Sign in</NextLink>
          <a href="https://github.com/mano45sudo-lgtm/lockd">GitHub</a>
        </span>
      </footer>
    </main>
  );
}
