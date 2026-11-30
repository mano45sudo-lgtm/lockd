import Image from "next/image";
import NextLink from "next/link";
import { PLATFORM_FEE_BPS, feeFor, formatINR } from "@lockd/shared";
import { ArrowRight, BadgeCheck, BellRing, Check, Droplets, Fingerprint, Layers, Link2, Lock, ReceiptText, Smartphone } from "lucide-react";
import { display, text } from "@/components/landing/fonts";
import { Logo } from "@/components/landing/Logo";
import "@/components/landing/landing.css";

export const metadata = { title: { absolute: "Lockd — get paid for the work you find yourself" } };

const FEE = `${PLATFORM_FEE_BPS / 100}%`;
const JOB = 10_000_00; // ₹10,000 in paise, the example job used across the page
const CUT = feeFor(JOB);

/**
 * Mascot poses cut from the character sheet (public/landing), with their pixel sizes.
 * The sheet is small (about 250px per pose), so poses are shown at 150px or less to stay sharp;
 * anything bigger uses the full-resolution mascot (/mascot.webp).
 */
const POSE = {
  jump: [530, 476],
  sleep: [410, 406],
  cry: [466, 392],
  nervous: [390, 466],
  popcorn: [498, 404],
  heart: [424, 464],
  question: [450, 492],
} as const;

function Pose({ name, className, alt = "" }: { name: keyof typeof POSE; className?: string; alt?: string }) {
  const [w, h] = POSE[name];
  return <Image src={`/landing/${name}.webp`} alt={alt} width={w} height={h} className={className} sizes="160px" />;
}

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
            <Logo size={40} />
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
              No more &ldquo;I&apos;ll pay you <em>tomorrow</em>.&rdquo;
            </h1>
            <p className="lk-lede">
              Your client puts the money with Lockd before you start. You do the work you&apos;re proud of, they say yes, and it&apos;s yours. If they go quiet, it&apos;s still yours a week later.
            </p>
            <div className="lk-actions">
              <NextLink href="/app" className="lk-btn lk-btn-primary">
                Send your first quote <ArrowRight size={16} aria-hidden />
              </NextLink>
              <span className="lk-fee">{FEE} fee, only when you get paid.</span>
            </div>
          </div>

          <div className="lk-stage" aria-label="The client's view of a locked job, with the Lockd mascot">
            <div className="lk-phone">
              <Image src="/landing/phone-locked.webp" alt="Client's phone: ₹10,000 locked for Cafe menu + Instagram posts" width={585} height={880} priority sizes="(min-width: 1024px) 300px, 56vw" />
            </div>
            <div className="lk-hero-mascot">
              <p className="lk-bubble">
                Got your ₹10,000.
                <br />
                It&apos;s safe with me.
              </p>
              <Image src="/mascot.webp" alt="Lockd's mascot, a fluffy blue monster, waving" width={775} height={800} priority sizes="(min-width: 1024px) 470px, 62vw" />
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

      {/* ---------- How it works: the same job, the same chat, with Lockd in it ---------- */}
      <section className="lk-sec lk-ghost lk-with" id="week">
        <div className="lk-ghost-copy">
          <h2 className="lk-h2">Same job. Same client. Different ending.</h2>
          <p className="lk-body">
            You still talk on WhatsApp. Lockd just sits in the middle of the deal: the money is locked before you start, your files stay watermarked until they say yes, and the invoice makes itself.
          </p>
          <p className="lk-quiet">
            <Pose name="sleep" className="lk-quiet-art" />
            <span>
              <strong>And if they go quiet?</strong> Seven days after you deliver, the money is released to you anyway. Nobody chases anybody.
            </span>
          </p>
        </div>
        <div className="lk-chat-wrap">
          <div className="lk-chat" aria-label="The same chat, with Lockd">
            <p className="lk-gap">Mon</p>
            <p className="lk-msg me">
              Hi Meera! Here&apos;s the quote for the menu and posts
              <span className="lk-link">
                <Link2 size={13} aria-hidden /> lockd.app/q/8lmw4W
              </span>
            </p>
            <p className="lk-sys is-lock">
              <Lock size={14} aria-hidden /> Meera locked {formatINR(JOB)}. Lockd is holding it.
            </p>
            <p className="lk-msg them">Done! Can&apos;t wait to see it</p>
            <p className="lk-gap">Fri</p>
            <p className="lk-msg me">Delivered! Previews are on the link</p>
            <p className="lk-sys">
              <Droplets size={14} aria-hidden /> Previews shared, watermarked until approval
            </p>
            <p className="lk-msg them">Love it!! Approving now</p>
            <p className="lk-sys is-paid">
              <BadgeCheck size={14} aria-hidden /> {formatINR(JOB - CUT)} released to you. Invoice INV-0001 is ready.
            </p>
          </div>
          <Pose name="jump" className="lk-chat-cry" />
        </div>
      </section>

      {/* ---------- The client's side: track your money like an order ---------- */}
      <section className="lk-sec lk-clients" id="clients">
        <div className="lk-stack">
          <h2 className="lk-h2">Paying a stranger up front is scary too.</h2>
          <p className="lk-body">
            If you&apos;re the client, your money never goes straight to the freelancer. You can see exactly where it is, the way you&apos;d track a parcel, and it only moves when you say so.
          </p>
        </div>
        <div className="lk-track-wrap">
          <Pose name="nervous" className="lk-track-art" />
          <div className="lk-track" aria-label="Example: tracking a ₹10,000 payment">
            <div className="lk-track-head">
              <div>
                <span className="lk-track-label">Your payment</span>
                <strong className="lk-track-amt">{formatINR(JOB)}</strong>
              </div>
              <span className="lk-track-status">
                <Lock size={13} aria-hidden /> With Lockd
              </span>
            </div>
            <p className="lk-track-for">Cafe menu + Instagram posts · Riya Sharma</p>
            <ol className="lk-track-line">
              <li className="is-done">
                <span className="lk-dot">
                  <Check size={12} strokeWidth={3} aria-hidden />
                </span>
                <strong>Paid by you</strong>
                <span>Mon, 10:40</span>
              </li>
              <li className="is-now">
                <span className="lk-dot">
                  <Lock size={12} strokeWidth={2.5} aria-hidden />
                </span>
                <strong>Held safely</strong>
                <span>Nobody can touch it</span>
              </li>
              <li>
                <span className="lk-dot" />
                <strong>To Riya</strong>
                <span>When you approve</span>
              </li>
            </ol>
            <div className="lk-track-actions" aria-hidden>
              <span className="lk-track-btn is-primary">Approve and release</span>
              <span className="lk-track-btn">Something&apos;s off</span>
            </div>
          </div>
        </div>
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

      {/* ---------- Closing: the mascot peeks out from behind the card, one hand gripping its edge ---------- */}
      <section className="lk-end">
        <div className="lk-end-inner">
          <div className="lk-end-wrap">
            <div className="lk-end-card">
              <h2 className="lk-h2">Your next client is one link away.</h2>
              <NextLink href="/app" className="lk-btn lk-btn-primary">
                Send a quote <ArrowRight size={16} aria-hidden />
              </NextLink>
            </div>
            <Image src="/landing/peek.webp" alt="" width={526} height={825} className="lk-peek" sizes="(min-width: 768px) 180px, 140px" />
          </div>
        </div>
      </section>

      <footer className="lk-foot">
        <span className="lk-logo">
          <Logo size={32} />
        </span>
        <span className="lk-foot-links">
          <NextLink href="/signin">Sign in</NextLink>
          <a href="https://github.com/mano45sudo-lgtm/lockd">GitHub</a>
        </span>
      </footer>
    </main>
  );
}
