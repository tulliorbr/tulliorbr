// Replaces the GitHub avatar that GitAscii embeds in the generated SVGs
// with a custom photo, so the README can show a different picture
// from the GitHub profile avatar.
// Usage: node swap-photo.mjs <photo.jpg|png|webp> <file.svg>...
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { extname } from 'node:path';

const [photo, ...svgs] = process.argv.slice(2);
if (!photo || !existsSync(photo)) {
  console.log(`No custom photo at ${photo}; keeping the GitHub avatar.`);
  process.exit(0);
}

const mime = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' }[extname(photo).toLowerCase()];
if (!mime) throw new Error(`Unsupported photo type: ${photo}`);
const dataUri = `data:${mime};base64,${readFileSync(photo).toString('base64')}`;

// The avatar is the only raster photo embedded as a JPEG; the tech icons are SVG data URIs.
const avatar = /data:image\/jpeg;base64,[A-Za-z0-9+/=]+/g;

for (const svg of svgs) {
  const src = readFileSync(svg, 'utf8');
  const matches = src.match(avatar) ?? [];
  if (matches.length !== 1) {
    console.log(`${svg}: expected 1 embedded avatar, found ${matches.length}; left unchanged.`);
    continue;
  }
  writeFileSync(svg, src.replace(avatar, dataUri));
  console.log(`${svg}: avatar replaced.`);
}
