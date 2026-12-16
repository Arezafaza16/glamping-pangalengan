// Converts originals in source-images/ to compressed WebP in public/images/.
// Usage: node scripts/optimize-images.mjs
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const SRC = 'source-images';
const OUT = 'public/images';
const WIDE = /^(hero|gallery)/; // full-bleed or lightbox images

for (const file of fs.readdirSync(SRC)) {
  if (!/\.(jpe?g|png)$/i.test(file)) continue;
  const base = file.replace(/\.[^.]+$/, '');
  const input = path.join(SRC, file);
  if (base === 'icon') {
    await sharp(input).resize(192, 192).png({ palette: true, quality: 80 }).toFile(path.join(OUT, 'icon-192.png'));
    await sharp(input).resize(512, 512).png({ palette: true, quality: 80 }).toFile(path.join(OUT, 'icon-512.png'));
    await sharp(input).resize(96, 96).webp({ quality: 85 }).toFile(path.join(OUT, 'icon.webp'));
    continue;
  }
  const width = base === 'client' ? 1400 : WIDE.test(base) ? 1600 : base.startsWith('team') ? 600 : 1000;
  await sharp(input).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 72 }).toFile(path.join(OUT, `${base}.webp`));
  if (WIDE.test(base)) {
    // Smaller variant for cards, thumbnails and phone-sized hero.
    await sharp(input).rotate().resize({ width: 800, withoutEnlargement: true }).webp({ quality: 60 }).toFile(path.join(OUT, `${base}-800.webp`));
  }
}
console.log('done');
