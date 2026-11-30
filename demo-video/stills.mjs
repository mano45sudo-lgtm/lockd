// Renders chosen frames to out/stills/ (one bundle for all).
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

const frames = process.argv.slice(2).map(Number);
const serveUrl = await bundle({
  entryPoint: path.resolve("src/index.ts"),
  webpackOverride: (c) => ({ ...c, resolve: { ...c.resolve, alias: { ...(c.resolve?.alias ?? {}), "@": path.resolve("src") } } }),
});
const browserExecutable = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const composition = await selectComposition({ serveUrl, id: process.env.COMP ?? "LockdStory", browserExecutable });
for (const frame of frames) {
  await renderStill({ composition, serveUrl, frame, output: `out/stills/f${String(frame).padStart(4, "0")}.png`, browserExecutable, scale: 0.5 });
  console.log("still", frame);
}
