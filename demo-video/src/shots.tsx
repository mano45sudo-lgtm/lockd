import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from "remotion";
import { TextReveal } from "@/components/kuchi/text-reveal";
import { CursorTrack } from "@/components/kuchi/cursor-track";
import { Bubble, C, Caption, Cream, FONT, Gradient, Mark, Phone, RoleChip, Shot as Screen, Window, WhiteFlash, Wordmark, camAt, ease, ramp } from "./ui";

// Screenshot sizes (px): desktop captures at 1600x1000 @2x, phone at 390x844 @3x.
const D = { imgW: 3200, imgH: 2000 };
const P = { imgW: 1170, imgH: 2532 };
// App window and phone placement on the 1920x1080 canvas.
const WIN = { x: 210, y: 120, w: 1500, h: 740 };
const PH = { cx: 960, cy: 500, sw: 388, sh: 840 };

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** White kinetic line on the gradient (Kuchi text-reveal, Lockd words). */
function Line({ text, size = 84, color = C.white, weight = 600 }: { text: string; size?: number; color?: string; weight?: number }) {
  return <TextReveal text={text} fontSize={size} color={color} fontWeight={weight} fontFamily={FONT} letterSpacing="-0.02em" />;
}

/** Cross-fade between screenshots on a schedule: [startFrame, src][] */
function Sequenced({ items, w, h, cam, fade = 12, img = D }: { items: [number, string][]; w: number; h: number; cam: (f: number) => ReturnType<typeof camAt>; fade?: number; img?: { imgW: number; imgH: number } }) {
  const f = useCurrentFrame();
  return (
    <>
      {items.map(([at, src], i) => {
        const next = items[i + 1]?.[0] ?? Infinity;
        const o = i === 0 ? 1 : interpolate(f, [at, at + fade], [0, 1], clamp);
        if (f < at || f > next + fade) return null;
        return (
          <div key={src} style={{ position: "absolute", inset: 0, opacity: o }}>
            <Screen src={src} {...img} w={w} h={h} cam={cam(f)} />
          </div>
        );
      })}
    </>
  );
}

// 1 · Kinetic type on cream: "Introducing"
export function S1() {
  return (
    <AbsoluteFill>
      <Cream />
      <Line text="Introducing" color={C.indigo} size={120} weight={600} />
    </AbsoluteFill>
  );
}

// 2 · Title card on the gradient: the problem, then the product
export function S2() {
  const f = useCurrentFrame();
  const logoIn = ramp(f, 244, 262);
  return (
    <AbsoluteFill>
      <Gradient />
      <Sequence from={4} durationInFrames={116}>
        <Line text="Freelancers find clients on WhatsApp and Instagram." size={62} />
      </Sequence>
      <Sequence from={120} durationInFrames={120}>
        <Line text="They do the work. Then the client goes quiet." size={66} />
      </Sequence>
      <Sequence from={240} durationInFrames={80}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: logoIn, transform: `scale(${0.92 + 0.08 * logoIn})` }}>
          <Wordmark size={150} color={C.white} markColor={C.white} />
        </AbsoluteFill>
      </Sequence>
      <Sequence from={320}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <div style={{ position: "absolute", top: 380 }}>
            <Line text="Quote. Lock. Invoice." size={110} weight={700} />
          </div>
          <div style={{ position: "absolute", top: 640, opacity: ramp(f, 340, 360), fontFamily: FONT, fontSize: 40, color: C.white, fontWeight: 500 }}>
            Escrow for freelance work you find yourself.
          </div>
        </AbsoluteFill>
      </Sequence>
      <WhiteFlash />
    </AbsoluteFill>
  );
}

// 3 · UI close-up: the freelancer builds a quote, cursor adds an item
export function S3() {
  const f = useCurrentFrame();
  const cam = (fr: number) =>
    camAt(fr, [
      { at: 0, scale: 1.0, x: 0.5, y: 0.3 },
      { at: 140, scale: 1.12, x: 0.42, y: 0.45 },
      { at: 150, scale: 1.0, x: 0.5, y: 0.5 },
      { at: 290, scale: 1.18, x: 0.42, y: 0.4 },
      { at: 300, scale: 1.0, x: 0.5, y: 0.5 },
      { at: 420, scale: 1.0, x: 0.5, y: 0.5 },
      { at: 500, scale: 1.75, x: 0.86, y: 0.5 },
      { at: 561, scale: 1.75, x: 0.86, y: 0.5 },
    ]);
  return (
    <AbsoluteFill>
      <Cream />
      <Window {...WIN}>
        <Sequenced items={[[0, "d_quote_empty.png"], [150, "d_quote_client.png"], [300, "d_quote_items.png"]]} w={WIN.w} h={WIN.h} cam={cam} />
      </Window>
      <Sequence from={300} durationInFrames={120}>
        <CursorTrack
          path={[
            { at: 0, x: 0.62, y: 0.82 },
            { at: 50, x: 0.29, y: 0.609, click: true },
            { at: 100, x: 0.33, y: 0.62 },
          ]}
        />
      </Sequence>
      <RoleChip label="Freelancer" />
      <Caption step={1} text="Build a quote: client, scope, line items, GST and terms" out={280} />
      <Sequence from={290}>
        <Caption step={1} text="A live preview shows exactly what the client will see" delay={10} />
      </Sequence>
    </AbsoluteFill>
  );
}

// 4 · Zoomed-out product UI on cream: the quote link, ready to share
export function S4() {
  const w = 1180, h = 640;
  return (
    <AbsoluteFill>
      <Cream />
      <Window x={(1920 - w) / 2} y={130} w={w} h={h}>
        <Screen src="d_job_created.png" {...D} w={w} h={h} cam={{ scale: 1.25, x: 0.36, y: 0.28 }} />
      </Window>
      <RoleChip label="Freelancer" />
      <Caption step={2} text="Lockd makes a quote link. Copy it or send it on WhatsApp." />
      <WhiteFlash />
    </AbsoluteFill>
  );
}

// 5 · Full product UI on the gradient: the client opens the link on a phone
export function S5() {
  const f = useCurrentFrame();
  const rise = ramp(f, 0, 24);
  return (
    <AbsoluteFill>
      <Gradient />
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - rise) * 60}px)`, opacity: rise }}>
        <Phone {...PH}>
          <Sequenced items={[[0, "p_quote_top.png"], [170, "p_held.png"]]} w={PH.sw} h={PH.sh} cam={() => ({ scale: 1, x: 0.5, y: 0 })} img={P} fade={14} />
        </Phone>
      </div>
      <RoleChip label="Client" />
      <Caption step={3} text="The client opens it on their phone. No app, no sign-up." out={165} />
      <Sequence from={170}>
        <Caption text="It says clearly: your money is held by Lockd, not sent." delay={8} />
      </Sequence>
    </AbsoluteFill>
  );
}

// 6 · Close-up: accept, then lock the money by UPI
export function S6() {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, 389], [1, 1.12], { ...clamp, easing: ease });
  return (
    <AbsoluteFill>
      <Gradient />
      <Phone {...PH} scale={s}>
        <Sequenced items={[[0, "p_accepted.png"], [190, "p_upi.png"]]} w={PH.sw} h={PH.sh} cam={() => ({ scale: 1, x: 0.5, y: 0 })} img={P} fade={14} />
      </Phone>
      <RoleChip label="Client" />
      <Caption step={4} text="They accept. The quote is sealed so it can't be changed." out={180} />
      <Sequence from={190}>
        <Caption step={4} text="Then they lock ₹10,000 by UPI. Lockd holds it, not the freelancer." delay={8} />
      </Sequence>
    </AbsoluteFill>
  );
}

// 7 · Close-up: the tap on Pay
export function S7() {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, 12], [1.12, 1.25], { ...clamp, easing: ease });
  return (
    <AbsoluteFill>
      <Gradient />
      <Phone {...PH} scale={s}>
        <Screen src="p_upi.png" {...P} w={PH.sw} h={PH.sh} cam={{ scale: 1, x: 0.5, y: 0 }} />
      </Phone>
      <CursorTrack variant="dot" path={[{ at: 0, x: 0.56, y: 0.7 }, { at: 16, x: 0.5, y: 0.601, click: true }]} />
    </AbsoluteFill>
  );
}

// 8 · Kinetic type: money is locked, work starts
export function S8() {
  return (
    <AbsoluteFill>
      <Gradient />
      <Sequence durationInFrames={160}>
        <Line text="₹10,000 is locked." size={110} weight={700} />
      </Sequence>
      <Sequence from={160}>
        <Line text="Now the work starts, with the money already there." size={62} />
      </Sequence>
    </AbsoluteFill>
  );
}

// 9 · Kinetic type, two lines: disputes
export function S9() {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Gradient />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", fontFamily: FONT, color: C.white, textAlign: "center" }}>
        <div style={{ fontSize: 84, fontWeight: 700, opacity: ramp(f, 0, 14), transform: `translateY(${(1 - ramp(f, 0, 14)) * 20}px)` }}>Something goes wrong?</div>
        <div style={{ marginTop: 28, fontSize: 52, fontWeight: 500, maxWidth: 1400, opacity: ramp(f, 24, 40), transform: `translateY(${(1 - ramp(f, 24, 40)) * 20}px)` }}>
          Either side can freeze the money. A Lockd reviewer decides.
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

function Pill({ scale = 1 }: { scale?: number }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "22px 40px", borderRadius: 999, background: C.white, boxShadow: "0 20px 60px rgba(49,46,129,0.3)", transform: `scale(${scale})`, fontFamily: FONT, fontWeight: 700, fontSize: 64, color: C.ink }}>
      <Mark size={68} />
      Lockd
    </div>
  );
}

// 10 · Logo in a sentence
export function S10() {
  const f = useCurrentFrame();
  const l = ramp(f, 10, 30), p = ramp(f, 30, 50), r = ramp(f, 60, 80);
  return (
    <AbsoluteFill>
      <Gradient />
      <AbsoluteFill style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 34, fontFamily: FONT, fontSize: 64, fontWeight: 600, color: C.white }}>
        <span style={{ opacity: l, transform: `translateX(${(1 - l) * -24}px)` }}>Every deal is safe with</span>
        <div style={{ opacity: p, transform: `scale(${0.85 + 0.15 * p})` }}>
          <Pill />
        </div>
        <span style={{ opacity: r, transform: `translateX(${(1 - r) * 24}px)` }}>on both sides.</span>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

// 11 · Logo pill with rings expanding
export function S11() {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Gradient />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        {[0, 1, 2].map((i) => {
          const t = interpolate(f, [i * 8, 60 + i * 8], [0, 1], { ...clamp, easing: ease });
          return (
            <div
              key={i}
              style={{ position: "absolute", width: 420 + t * (900 + i * 300), height: 140 + t * (420 + i * 160), borderRadius: 999, background: `rgba(255,255,255,${0.22 - i * 0.05})`, opacity: 1 - t * 0.6 }}
            />
          );
        })}
        <Pill scale={1 + ramp(f, 0, 20) * 0.08} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

// 12 · Transition: window zooms up; delivery with watermarked preview, client approves
export function S12() {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, 14], [0.45, 1], { ...clamp, easing: ease });
  return (
    <AbsoluteFill>
      <Gradient />
      <Window {...WIN} scale={s} opacity={ramp(f, 0, 8)}>
        <Screen src="d_client_delivery.png" {...D} w={WIN.w} h={WIN.h} cam={{ scale: 1, x: 0.5, y: 0.5 }} />
      </Window>
      <CursorTrack path={[{ at: 30, x: 0.7, y: 0.85 }, { at: 70, x: 0.5, y: 0.656, click: true }]} />
      <RoleChip label="Client" />
      <Caption step={5} text="The work arrives as watermarked previews. Originals stay locked." delay={14} />
    </AbsoluteFill>
  );
}

// 13 · Transition: approved → released, files unlock, invoice made
export function S13() {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, 12], [0.9, 1], { ...clamp, easing: ease });
  const cam = (fr: number) => camAt(fr, [
    { at: 0, scale: 1, x: 0.5, y: 0.2 },
    { at: 120, scale: 1.12, x: 0.5, y: 0.35 },
    { at: 130, scale: 1, x: 0.5, y: 0.4 },
    { at: 249, scale: 1.15, x: 0.5, y: 0.45 },
  ]);
  return (
    <AbsoluteFill>
      <Gradient />
      <Window x={110} y={40} w={1700} h={860} scale={s}>
        <Sequenced items={[[0, "d_client_released.png"], [130, "d_client_invoice.png"]]} w={1700} h={860} cam={cam} />
      </Window>
      <Caption step={6} text="Approved, or no reply in 7 days: the money is released. Files unlock." out={122} />
      <Sequence from={130}>
        <Caption step={6} text="And the invoice is made automatically." delay={8} />
      </Sequence>
    </AbsoluteFill>
  );
}

// 14 · Product UI with bubbles; ends on the call to action
export function S14() {
  const f = useCurrentFrame();
  const end = ramp(f, 62, 78);
  return (
    <AbsoluteFill>
      <Gradient />
      <Window x={110} y={70} w={1300} h={800}>
        <Screen src="d_dashboard_after.png" {...D} w={1300} h={800} cam={{ scale: 1, x: 0.5, y: 0.3 }} />
      </Window>
      <Bubble text="₹10,000 locked" delay={6} top={210} accent />
      <Bubble text="₹8,000 released" delay={18} top={320} />
      <Bubble text="Invoice INV-2026-0001" delay={30} top={430} />
      <AbsoluteFill style={{ opacity: end, background: "rgba(245,245,247,0.94)", alignItems: "center", justifyContent: "center", fontFamily: FONT, textAlign: "center" }}>
        <div style={{ transform: `translateY(${(1 - end) * 20}px)`, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
          <Wordmark size={110} />
          <div style={{ fontSize: 64, fontWeight: 700, color: C.ink }}>Quote. Lock. Invoice.</div>
          <div style={{ fontSize: 34, fontWeight: 500, color: C.indigo }}>web-production-2f86fa05.up.railway.app</div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

export const VIEWS = [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14];
