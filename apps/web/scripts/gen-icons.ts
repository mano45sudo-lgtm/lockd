/** Generates the app icons in public/icons from one SVG. Run: pnpm --filter web icons */
import sharp from "sharp";
import { writeFileSync } from "node:fs";

const lock = (size: number, pad: number, radius: number) => {
  const s = size - pad * 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" rx="${radius}" fill="#0f766e"/>
  <g transform="translate(${pad} ${pad}) scale(${s / 20})">
    <path fill="#ffffff" fill-rule="evenodd" d="M10 1a4.5 4.5 0 0 0-4.5 4.5V9H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-.5V5.5A4.5 4.5 0 0 0 10 1Zm3 8V5.5a3 3 0 1 0-6 0V9h6Z"/>
  </g>
</svg>`;
};

(async () => {
  const out = "public/icons";
  // Regular icons: rounded square. Maskable: full bleed with a larger safe zone.
  writeFileSync(`${out}/icon.svg`, lock(512, 120, 112));
  await sharp(Buffer.from(lock(512, 120, 112))).png().toFile(`${out}/icon-512.png`);
  await sharp(Buffer.from(lock(512, 120, 112))).resize(192, 192).png().toFile(`${out}/icon-192.png`);
  await sharp(Buffer.from(lock(512, 150, 0))).png().toFile(`${out}/maskable-512.png`);
  await sharp(Buffer.from(lock(180, 40, 0))).png().toFile(`${out}/apple-touch-icon.png`);
  await sharp(Buffer.from(lock(64, 12, 14))).resize(32, 32).png().toFile(`${out}/favicon-32.png`);
  console.log("icons written");
})();
