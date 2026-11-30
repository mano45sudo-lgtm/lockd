import { Audio, Sequence, interpolate, staticFile } from "remotion";
import { DURATION } from "./blueprint";

// Cue sheet from the Kuchi blueprint (frames at 30 fps). lead = measured frames from file start to its peak.
const CUES: { at: number; lead: number; src: string; gain: number; why: string }[] = [
  { at: 8, lead: 3, src: "sfx/switch-01.wav", gain: 0.25, why: "shot 1: word lands" },
  { at: 71, lead: 3, src: "sfx/switch-01.wav", gain: 0.22, why: "shot 2: first line" },
  { at: 187, lead: 3, src: "sfx/switch-01.wav", gain: 0.22, why: "shot 2: second line" },
  { at: 310, lead: 2, src: "sfx/ding-01.wav", gain: 0.45, why: "shot 2: Lockd logo reveal" },
  { at: 389, lead: 3, src: "sfx/switch-01.wav", gain: 0.25, why: "shot 2: Quote. Lock. Invoice." },
  { at: 826, lead: 3, src: "sfx/mouse-click-01.wav", gain: 0.3, why: "shot 3: click Add item" },
  { at: 2036, lead: 3, src: "sfx/mouse-click-01.wav", gain: 0.3, why: "shot 7: tap Pay" },
  { at: 2056, lead: 2, src: "sfx/ding-01.wav", gain: 0.45, why: "shot 8: money locked (hit)" },
  { at: 2216, lead: 3, src: "sfx/switch-01.wav", gain: 0.22, why: "shot 8: second line" },
  { at: 2662, lead: 2, src: "sfx/ding-01.wav", gain: 0.5, why: "shot 10: logo reveal" },
  { at: 3024, lead: 2, src: "sfx/whoosh-01.wav", gain: 0.4, why: "shot 11: rings expand (reveal)" },
  { at: 3111, lead: 2, src: "sfx/whoosh-01.wav", gain: 0.4, why: "shot 12: window zooms in" },
  { at: 3181, lead: 3, src: "sfx/mouse-click-01.wav", gain: 0.3, why: "shot 12: click Approve" },
  { at: 3217, lead: 2, src: "sfx/whoosh-01.wav", gain: 0.35, why: "shot 13: transition" },
  { at: 3473, lead: 3, src: "sfx/switch-01.wav", gain: 0.22, why: "shot 14: bubble" },
  { at: 3485, lead: 3, src: "sfx/switch-01.wav", gain: 0.22, why: "shot 14: bubble" },
  { at: 3497, lead: 3, src: "sfx/switch-01.wav", gain: 0.22, why: "shot 14: bubble" },
  { at: 3531, lead: 2, src: "sfx/ding-01.wav", gain: 0.5, why: "shot 14: end card" },
];

// Voiceover (ElevenLabs, from VOICEOVER.md), one clip per paragraph, placed in its shot. len = clip length in frames.
const VO: { at: number; len: number; src: string }[] = [
  { at: 6, len: 35, src: "vo/vo-01.wav" },
  { at: 77, len: 375, src: "vo/vo-02.wav" },
  { at: 488, len: 458, src: "vo/vo-03.wav" },
  { at: 1048, len: 145, src: "vo/vo-04.wav" },
  { at: 1301, len: 272, src: "vo/vo-05.wav" },
  { at: 1640, len: 250, src: "vo/vo-06.wav" },
  { at: 2064, len: 287, src: "vo/vo-07.wav" },
  { at: 2461, len: 155, src: "vo/vo-08.wav" },
  { at: 2672, len: 258, src: "vo/vo-09.wav" },
  { at: 3115, len: 288, src: "vo/vo-10.wav" },
  { at: 3500, len: 95, src: "vo/vo-11.wav" },
];

export type Stem = "all" | "sfx" | "music" | "voice";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Music level: 0.32 alone, ducked to 0.12 while the voice speaks (6-frame ease), faded at both ends. */
function bedVolume(f: number, voice: boolean) {
  let duck = 0;
  if (voice) for (const v of VO) duck = Math.max(duck, interpolate(f, [v.at - 6, v.at, v.at + v.len, v.at + v.len + 6], [0, 1, 1, 0], clamp));
  const level = 0.32 - duck * 0.2;
  return level * interpolate(f, [0, 30, DURATION - 40, DURATION - 1], [0, 1, 1, 0], clamp);
}

/** Music bed + sound effects + voiceover clips. */
export function Sound({ stem = "all", voice = true }: { stem?: Stem; voice?: boolean }) {
  return (
    <>
      {(stem === "all" || stem === "music") && <Audio src={staticFile("music/bed.mp3")} volume={(f) => bedVolume(f, voice)} />}
      {(stem === "all" || stem === "sfx") &&
        CUES.map((c, i) => (
          <Sequence key={i} from={Math.max(0, c.at - c.lead)} durationInFrames={60} name={`sfx ${c.why}`}>
            <Audio src={staticFile(c.src)} volume={c.gain} />
          </Sequence>
        ))}
      {voice && (stem === "all" || stem === "voice") &&
        VO.map((v, i) => (
          <Sequence key={`vo${i}`} from={v.at} durationInFrames={v.len + 15} name={`voice ${i + 1}`}>
            <Audio src={staticFile(v.src)} volume={1} />
          </Sequence>
        ))}
    </>
  );
}
