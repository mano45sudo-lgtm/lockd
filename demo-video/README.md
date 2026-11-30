# Lockd demo video

A 92-second product demo built in [Remotion](https://remotion.dev), paced from a [Kuchi](https://kuchi.kalarislabs.com) template (Tavus PAL) and driven by the ElevenLabs voiceover.

- `src/Story.tsx` + `src/timeline.ts`: the final video (`LockdStory`). Every subtitle is the sentence being spoken; scene changes sit on the voice's pauses.
- `src/shots.tsx`, `src/sound.tsx`: the first 2-minute version (`LockdDemo`), kept for reference.
- `public/screens/`: real app screens captured from the local app with demo data.
- `public/raw-vo.mp3`: the voiceover. `public/sfx/`: CC0 sound effects (see `sound-credits.md`).
- `VOICEOVER.md`, `STORYBOARD.md`: script and shot list.

```bash
npm install
npx remotion studio                       # preview
COMP=LockdStory node render.mjs out/lockd-story.mp4
```
