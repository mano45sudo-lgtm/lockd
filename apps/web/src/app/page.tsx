import Image from "next/image";
import NextLink from "next/link";
import { PLATFORM_FEE_BPS } from "@lockd/shared";
import { ArrowRight, Lock } from "lucide-react";
import { land, landMono } from "@/components/landing/fonts";
import "@/components/landing/landing.css";

export const metadata = { title: { absolute: "Lockd — get paid for the work you find yourself" } };

const FEE = `${PLATFORM_FEE_BPS / 100}%`;

const WEEK = [
  { when: "Mon 10:02", text: "You send a quote link on WhatsApp. Line items, GST, terms. One link." },
  { when: "Mon 10:40", text: "Your client accepts and locks ₹10,000 by UPI. It sits with Lockd. Not with you, not with them." },
  { when: "Fri 18:15", text: "You deliver. They see watermarked previews, not your files." },
  { when: "Fri 18:30", text: "They approve. The money is released, the originals unlock, and the GST invoice is already made." },
  { when: "Day 7", text: "Or they go quiet. Seven days after delivery, it's released to you anyway." },
];

const DETAILS = [
  ["GST invoices", "with GSTINs and place of supply, made the moment you're paid."],
  ["Milestones", "for the big jobs: two to ten stages, each one locked before it starts."],
  ["Watermarks", "on images, PDFs, Word files and video until the money moves."],
  ["Fingerprints", "on the accepted quote and every file, so nobody remembers the deal differently."],
  ["No app for clients.", "The link opens in any phone browser. No account, no download."],
  ["Alerts", "when they open the quote, accept, pay and approve."],
] as const;

const FAQ = [
  { q: "Does my client need to sign up?", a: "No. They tap your link, read the quote, accept and pay by UPI. That's the whole client side." },
  { q: "What if they never reply after I deliver?", a: "Then the clock does the chasing. Seven days after delivery the money is released to you, invoice included." },
  { q: "Can they just screenshot the work?", a: "They can screenshot a watermark. The clean originals unlock only when the money is released." },
  { q: "What if we disagree?", a: "Either of you can freeze the money. A Lockd reviewer reads the quote, looks at the delivery, hears both sides once, and releases, refunds or splits." },
  { q: "Is real money moving today?", a: "Not yet. The UPI step is simulated while we set up a licensed escrow partner. Everything around it works." },
];

export default function LandingPage() {
  return (
    <main className={`lk ${land.variable} ${landMono.variable}`}>
      {/* Hero: the mascot rises from the bottom edge. */}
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
              Then do the work.
            </h1>
            <p className="lk-lede">
              Lockd holds your client&apos;s payment from the moment they say yes. You deliver, they approve, it&apos;s yours. &ldquo;I&apos;ll pay next week&rdquo; stops being your problem.
            </p>
            <div className="lk-actions">
              <NextLink href="/app" className="lk-btn lk-btn-primary">
                Send a quote <ArrowRight size={16} aria-hidden />
              </NextLink>
              <span className="lk-mono lk-fee">{FEE} fee · only when you&apos;re paid</span>
            </div>
          </div>

          <div className="lk-mascot">
            <p className="lk-bubble">
              ₹10,000 locked.
              <br />
              Go make something good.
            </p>
            <Image src="/mascot.webp" alt="Lockd's mascot, a fluffy blue monster, waving" width={775} height={800} priority sizes="(min-width: 1024px) 560px, 80vw" />
          </div>
        </div>
      </section>

      {/* The problem, told as the chat everyone has had. */}
      <section className="lk-sec lk-ghost">
        <div className="lk-chat" aria-label="A chat where the client stops replying">
          <p className="lk-msg them">Love it!! Sending the payment tonight</p>
          <p className="lk-msg me">Thank you! Final files are in the drive</p>
          <p className="lk-mono lk-gap">4 days later</p>
          <p className="lk-msg me">Hi! Just checking on the payment?</p>
          <p className="lk-mono lk-seen">Seen</p>
          <p className="lk-msg me">Hi again, following up on the invoice</p>
          <p className="lk-mono lk-seen">Seen</p>
        </div>
        <div className="lk-ghost-copy">
          <h2 className="lk-h2">You&apos;ve had this chat.</h2>
          <p className="lk-body">
            You did the work. They loved it. Then: seen, no reply. Lockd exists so the money is settled before your files ever leave your laptop.
          </p>
        </div>
      </section>

      {/* How it works, as one ordinary week. */}
      <section className="lk-sec" id="week">
        <h2 className="lk-h2">The same job, with Lockd.</h2>
        <ol className="lk-week">
          {WEEK.map((s) => (
            <li key={s.when}>
              <span className="lk-mono lk-when">{s.when}</span>
              <span className="lk-what">{s.text}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* The other side of the deal. */}
      <section className="lk-sec lk-split" id="clients">
        <h2 className="lk-h2">Paying a stranger up front is scary too.</h2>
        <p className="lk-body">
          If you&apos;re the client, your money goes to Lockd, not to the freelancer. It moves only when you approve the work. If something is off, a real person looks at the quote, the files and both sides before anything is released.
        </p>
      </section>

      <section className="lk-sec">
        <h2 className="lk-h2">The boring parts, handled.</h2>
        <ul className="lk-details">
          {DETAILS.map(([k, v]) => (
            <li key={k}>
              <strong>{k}</strong> {v}
            </li>
          ))}
        </ul>
      </section>

      <section className="lk-sec lk-pricing" id="pricing">
        <p className="lk-price">{FEE}</p>
        <div>
          <h2 className="lk-h3">Only when you get paid.</h2>
          <p className="lk-body">No plans, no per-quote charges. If the money doesn&apos;t reach you, we don&apos;t earn either.</p>
        </div>
      </section>

      <section className="lk-sec" id="faq">
        <h2 className="lk-h2">Fair questions.</h2>
        <div className="lk-faq">
          {FAQ.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Closing band: the mascot leans in from the side. */}
      <section className="lk-end">
        <div className="lk-end-copy">
          <h2 className="lk-h2">Your next client is one link away.</h2>
          <NextLink href="/app" className="lk-btn lk-btn-light">
            Send a quote <ArrowRight size={16} aria-hidden />
          </NextLink>
        </div>
        <Image src="/mascot.webp" alt="" width={775} height={800} className="lk-end-mascot" sizes="(min-width: 768px) 420px, 60vw" />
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
