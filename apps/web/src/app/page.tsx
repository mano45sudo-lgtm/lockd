import NextLink from "next/link";
import { PLATFORM_FEE_BPS } from "@lockd/shared";
import { ArrowRight } from "lucide-react";
import { CalendarIcon, CoinDoodle, CrayonWord, LinkIcon, PhoneIcon, QrIcon, HeartDoodle, LockDoodle, MarkerDefs, PlaneDoodle, SparkleDoodle, SunDoodle, Underline } from "@/components/landing/Marker";
import { crayon, land } from "@/components/landing/fonts";
import "@/components/landing/landing.css";

export const metadata = { title: { absolute: "Lockd — get paid for the work you find yourself" } };

// Where the main button goes. Switch to the waitlist when it exists.
const CTA = { href: "/app", label: "Enter dashboard" };

const INK = "#1a1a1f";
const FONT = "var(--font-land), system-ui, sans-serif";

export default function LandingPage() {
  return (
    <main className={`lk-page ${land.variable} ${crayon.variable}`} style={{ color: INK, fontFamily: FONT }}>
      <MarkerDefs />

      {/* Crayon doodles up top */}
      <span className="lk-abs lk-sun" aria-hidden>
        <SunDoodle width={110} />
      </span>
      <span className="lk-abs lk-sparkle hide-mobile" aria-hidden>
        <SparkleDoodle width={44} ink="teal" />
      </span>

      <section className="lk-hero">
        <section className="lk-copy lk-rise">
          <LockDoodle size={84} />
          <h1 className="lk-title">
            Lockd holds <CrayonWord ink="indigo" seed={1}>your client&apos;s money</CrayonWord> until the work is done, so you never have to chase a{" "}
            <span className="lk-underlined">
              payment
              <span className="lk-underline" aria-hidden>
                <Underline />
              </span>
            </span>{" "}
            again.
          </h1>
          <p className="lk-lede">
            Send a <span style={{ whiteSpace: "nowrap" }}><LinkIcon /><CrayonWord ink="teal" seed={2}>quote link</CrayonWord></span> on WhatsApp. Your client locks the payment by <span style={{ whiteSpace: "nowrap" }}><PhoneIcon /><QrIcon /><CrayonWord ink="indigo" seed={3}>UPI</CrayonWord></span> before you start. You deliver, they approve, and it&apos;s yours, with the invoice already made. If they go quiet, it&apos;s released to you after <span style={{ whiteSpace: "nowrap" }}><CalendarIcon /><CrayonWord ink="pink" seed={4}>7 days</CrayonWord></span> anyway.
          </p>
          <span className="lk-cta-row">
            <NextLink href={CTA.href} className="lk-cta">
              {CTA.label} <ArrowRight size={16} />
            </NextLink>
            <span className="lk-note">{PLATFORM_FEE_BPS / 100}% only when you get paid</span>
          </span>
        </section>
      </section>

      {/* A few doodles along the bottom edge */}
      <span className="lk-abs lk-plane" aria-hidden>
        <PlaneDoodle width={150} />
      </span>
      <span className="lk-abs lk-coin hide-mobile" aria-hidden>
        <CoinDoodle width={70} />
      </span>
      <span className="lk-abs lk-heart" aria-hidden>
        <HeartDoodle width={84} />
      </span>
    </main>
  );
}
