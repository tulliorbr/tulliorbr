// When the card image host (assets.tcgdex.net) is down, GitAscii embeds a
// blank 1x1 PNG in place of each Pokémon card. This puts back saved copies.
// Each card is embedded twice (href and xlink:href), in widget order.
// Usage: node restore-cards.mjs <cards-dir> <file.svg>...
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [dir, ...svgs] = process.argv.slice(2);
const cards = readdirSync(dir).filter(f => f.endsWith('.png')).sort()
  .map(f => `data:image/png;base64,${readFileSync(join(dir, f)).toString('base64')}`);

const png = /data:image\/png;base64,([A-Za-z0-9+/=]+)/g;
const BLANK_MAX_BYTES = 1000; // a real card is tens of KB; the placeholder is 68 bytes

for (const svg of svgs) {
  const src = readFileSync(svg, 'utf8');
  const found = src.match(png) ?? [];
  if (found.length !== cards.length * 2) {
    console.log(`${svg}: expected ${cards.length * 2} card images, found ${found.length}; left unchanged.`);
    continue;
  }
  let i = 0, restored = 0;
  const out = src.replace(png, (uri, b64) => {
    const card = cards[Math.floor(i++ / 2)];
    if (Buffer.from(b64, 'base64').length > BLANK_MAX_BYTES) return uri;
    restored++;
    return card;
  });
  if (restored) writeFileSync(svg, out);
  console.log(`${svg}: ${restored} blank card image(s) restored.`);
}
