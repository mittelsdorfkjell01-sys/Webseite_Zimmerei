import sharp from 'sharp';
import { readdir, access } from 'fs/promises';
import { join, extname, basename } from 'path';

// Aufruf: node scripts/optimize-images.mjs [--force]
// Ohne --force werden vorhandene WebP-Dateien übersprungen.
const force = process.argv.includes('--force');

const imgDir = new URL('../img/', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');
const logoSrc = new URL('../Logo.png', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');

const exists = p => access(p).then(() => true, () => false);

// Breiten für srcset: Hauptdatei (name.webp) und kleine Variante (name-800.webp)
const variants = [
  { width: 1400, suffix: '' },
  { width: 800,  suffix: '-800' },
];

// Logo
const logoDest = logoSrc.replace('Logo.png', 'logo.webp');
if (force || !(await exists(logoDest))) {
  await sharp(logoSrc)
    .resize(320, null, { withoutEnlargement: true })
    .webp({ quality: 85 })
    .toFile(logoDest);
  console.log('Logo.png → logo.webp (320px)');
}

// Projektbilder
const files = await readdir(imgDir);
const jpgs = files.filter(f => ['.jpg', '.jpeg'].includes(extname(f).toLowerCase()));

for (const file of jpgs) {
  const src = join(imgDir, file);
  for (const { width, suffix } of variants) {
    const dest = join(imgDir, basename(file, extname(file)) + suffix + '.webp');
    if (!force && await exists(dest)) continue;
    await sharp(src)
      .resize(width, null, { withoutEnlargement: true })
      .webp({ quality: 82 })
      .toFile(dest);
    const m = await sharp(dest).metadata();
    console.log(`${file} → ${basename(dest)} (${m.width}x${m.height})`);
  }
}

console.log('Fertig.');
