import NextLink from "next/link";
import { PLATFORM_FEE_BPS } from "@lockd/shared";
import { ArrowRight, FileText, Fingerprint, Gavel, Link2, Lock, ReceiptText, ShieldCheck, Timer, Droplets } from "lucide-react";
import { CalendarSticker, CoinSticker, PadlockSticker, PhoneSticker, QuoteSticker } from "@/components/landing/Stickers";
import { land } from "@/components/landing/fonts";
import "@/components/landing/landing.css";

export const metadata = { title: { absolute: "Lockd — get paid for the work you find yourself" } };

const FEE = `${PLATFORM_FEE_BPS / 100}%`;
const NAV = [
  { href: "#top", label: "Home" },
  { href: "#features", label: "Features" },
  { href: "#how", label: "How it works" },
  { href: "#pricing", label: "Pricing" },
  { href: "#faq", label: "FAQ" },
];

const STEPS = [
  { verb: "Quote", text: "Build the quote with line items, GST and terms. Send one link on WhatsApp." },
  { verb: "Lock", text: "Your client accepts on their phone and locks the full amount by UPI. Lockd holds it, not you, not them." },
  { verb: "Deliver", text: "Upload the work. Your client sees watermarked previews until they approve." },
  { verb: "Get paid", text: "Approval releases the money and makes the invoice. Silence for 7 days releases it anyway." },
];

const FEATURES = [
  { icon: Link2, title: "One link, no app", text: "Clients open the quote in any phone browser. No account, no download." },
  { icon: Lock, title: "Money locked first", text: "Work starts only after the amount is held in escrow." },
  { icon: Droplets, title: "Auto-watermark", text: "Images, PDFs, Word files and video stay watermarked until release." },
  { icon: Timer, title: "7-day auto-release", text: "If the client goes quiet after delivery, the money is released to you." },
  { icon: ReceiptText, title: "GST invoices", text: "A tax invoice with GSTINs and place of supply, made at release." },
  { icon: FileText, title: "Milestones", text: "Split a big job into 2 to 10 stages, each locked before it starts." },
  { icon: Fingerprint, title: "Tamper-proof terms", text: "The accepted quote and every delivered file are fingerprinted." },
  { icon: Gavel, title: "Fair disputes", text: "Either side can freeze the money. A reviewer decides: release, refund or split." },
];

const FAQ = [
  { q: "Does my client need an account?", a: "No. They open your quote link on their phone, accept it and pay by UPI. That's all." },
  { q: "What if the client never replies after I deliver?", a: "Seven days after delivery, the locked money is released to you automatically, with the invoice." },
  { q: "What does the client see before paying for the result?", a: "Watermarked previews. The original files unlock the moment the money is released." },
  { q: "What if something goes wrong?", a: "Either side can raise a dispute, which freezes the money. A Lockd reviewer looks at the quote, the delivery and both sides, then releases, refunds or splits it." },
  { q: "How much does it cost?", a: `${FEE} of the amount released to you. Nothing to sign up, nothing per quote.` },
  { q: "Is real money moving today?", a: "Not yet. The UPI step is simulated while we work with a licensed escrow partner. Everything else works end to end." },
];

export default function LandingPage() {
  return (
    <main className={`lk ${land.variable}`}>
      <section className="lk-hero" id="top">
        <header className="lk-bar">
          <NextLink href="/" className="lk-logo" aria-label="Lockd home">
            <span className="lk-logo-mark" aria-hidden>
              <Lock size={14} strokeWidth={2.75} />
            </span>
            lockd
          </NextLink>
          <nav className="lk-pill" aria-label="Sections">
            {NAV.map((n, i) => (
              <a key={n.href} href={n.href} className={i === 0 ? "is-current" : undefined}>
                {n.label}
              </a>
            ))}
          </nav>
          <NextLink href="/app" className="lk-btn-dark">
            Open dashboard
          </NextLink>
        </header>

        <div className="lk-stage">
          <h1 className="lk-word">
            lockd<span className="lk-dot" aria-hidden />
            <span className="lk-sr"> — escrow for freelancers</span>
          </h1>
          <span className="lk-st lk-st-lock" aria-hidden><PadlockSticker /></span>
          <span className="lk-st lk-st-coin" aria-hidden><CoinSticker /></span>
          <span className="lk-st lk-st-cal" aria-hidden><CalendarSticker /></span>
          <span className="lk-st lk-st-phone" aria-hidden><PhoneSticker /></span>
          <span className="lk-st lk-st-quote" aria-hidden><QuoteSticker /></span>
        </div>

        <footer className="lk-hero-foot">
          <div>
            <p className="lk-meta">Escrow for freelance work · UPI · 7-day auto-release</p>
            <p className="lk-tag">
              Quote. Lock. Invoice.
              <br />
              Get paid for the work you find.
            </p>
          </div>
          <p className="lk-meta lk-meta-right">{FEE} only when you get paid</p>
        </footer>
      </section>

      <section className="lk-sec" id="how">
        <h2 className="lk-h2">From quote to paid, in four moves.</h2>
        <ol className="lk-steps">
          {STEPS.map((s) => (
            <li key={s.verb}>
              <span className="lk-step-verb">{s.verb}</span>
              <span className="lk-step-text">{s.text}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="lk-sec" id="features">
        <h2 className="lk-h2">Everything a deal needs, nothing your client has to install.</h2>
        <ul className="lk-features">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <li key={title}>
              <Icon size={20} strokeWidth={2} className="lk-f-icon" aria-hidden />
              <span>
                <strong>{title}.</strong> {text}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="lk-sec lk-pricing" id="pricing">
        <div className="lk-price">
          <span className="lk-price-num">{FEE}</span>
          <span className="lk-price-text">
            of what&apos;s released to you. Charged only when you get paid. No subscription, no per-quote fee.
          </span>
        </div>
        <NextLink href="/app" className="lk-btn-primary">
          Send your first quote <ArrowRight size={18} aria-hidden />
        </NextLink>
      </section>

      <section className="lk-sec" id="faq">
        <h2 className="lk-h2">Questions</h2>
        <div className="lk-faq">
          {FAQ.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <footer className="lk-foot">
        <span className="lk-foot-brand">
          <ShieldCheck size={16} aria-hidden /> lockd
        </span>
        <span>Escrow for the freelance work you find yourself.</span>
        <span className="lk-foot-links">
          <NextLink href="/signin">Sign in</NextLink>
          <a href="https://github.com/mano45sudo-lgtm/lockd">GitHub</a>
        </span>
      </footer>
    </main>
  );
}
