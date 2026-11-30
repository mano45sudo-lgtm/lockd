// Full render: node render.mjs [out.mp4] [voice file in public/, optional]
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const out = process.argv[2] ?? "out/lockd-demo.mp4";
const stem = process.argv[3] ?? "all";
const serveUrl = await bundle({
  entryPoint: path.resolve("src/index.ts"),
  webpackOverride: (c) => ({ ...c, resolve: { ...c.resolve, alias: { ...(c.resolve?.alias ?? {}), "@": path.resolve("src") } } }),
});
const browserExecutable = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const inputProps = { voice: true, stem };
const composition = await selectComposition({ serveUrl, id: process.env.COMP ?? "LockdStory", browserExecutable, inputProps });
let last = -1;
await renderMedia({
  composition, serveUrl, codec: out.endsWith(".wav") ? "wav" : "h264", ...(out.endsWith(".wav") ? {} : { crf: 18 }), outputLocation: out, browserExecutable, inputProps,
  onProgress: ({ progress }) => { const p = Math.floor(progress * 10); if (p !== last) { last = p; console.log(`${p * 10}%`); } },
});
console.log("rendered", out);
