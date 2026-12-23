// The same fleet photo and angled edge as the homepage, in the 1200×630 share format.
import sharp from 'sharp';
import { readFileSync } from 'node:fs';

const logo = readFileSync('src/img/logoBD.svg', 'utf8')
  .replace(/fill="#[a-f0-9]+"/g, 'fill="#ffffff"');
const whiteLogo = await sharp(Buffer.from(logo), { density: 180 })
  .resize(350)
  .png()
  .toBuffer();
const fleet = await sharp('src/img/bd7.jpg')
  .resize(810, 630, { position: 'centre' })
  .png()
  .toBuffer();
const overlay = `<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <path d="M0 0 H542 L418 630 H0 Z" fill="#051525"/>
  <path d="M466 388 L418 630" stroke="#ffb237" stroke-width="8"/>
  <text x="58" y="406" font-family="Arial, sans-serif" font-weight="bold" font-size="41" fill="white">Транспорт робе</text>
  <text x="58" y="459" font-family="Arial, sans-serif" font-size="35" fill="#ffb237">Србија и регион</text>
</svg>`;
await sharp({
  create: { width: 1200, height: 630, channels: 3, background: '#051525' },
})
  .composite([
    { input: fleet, left: 390, top: 0 },
    { input: Buffer.from(overlay) },
    { input: whiteLogo, left: 52, top: 123 },
  ])
  .jpeg({ quality: 85, mozjpeg: true })
  .toFile('src/img/og-default.jpg');
