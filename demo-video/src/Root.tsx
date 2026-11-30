import { AbsoluteFill, Composition, Sequence } from "remotion";
import "./styles.css";
import { DURATION, FPS, HEIGHT, SHOTS, WIDTH, len } from "./blueprint";
import { VIEWS } from "./shots";
import { Sound, type Stem } from "./sound";
import { Story } from "./Story";
import { DURATION as STORY_DURATION } from "./timeline";

export function LockdDemo({ voice = true, stem = "all" }: { voice?: boolean; stem?: Stem }) {
  return (
    <AbsoluteFill style={{ background: "#F5F5F7" }}>
      {SHOTS.map((s, i) => {
        const View = VIEWS[i];
        return (
          <Sequence key={s.shot} from={s.start} durationInFrames={len(s)} premountFor={30} name={`Shot ${s.shot}`}>
            <View />
          </Sequence>
        );
      })}
      <Sound voice={voice} stem={stem} />
    </AbsoluteFill>
  );
}

export const RemotionRoot = () => (
  <>
    <Composition id="LockdStory" component={Story} defaultProps={{} as { music?: string }} fps={FPS} width={WIDTH} height={HEIGHT} durationInFrames={STORY_DURATION} />
    <Composition id="LockdDemo" component={LockdDemo} defaultProps={{ voice: true, stem: "all" } as { voice?: boolean; stem?: Stem }} fps={FPS} width={WIDTH} height={HEIGHT} durationInFrames={DURATION} />
  </>
);

