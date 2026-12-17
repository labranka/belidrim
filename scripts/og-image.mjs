// Social preview uses the same Cyrillic wordmark and road image as the site.
import sharp from 'sharp';
import { readFileSync } from 'node:fs';

const logo = readFileSync('src/img/logoBD.svg', 'utf8')
  .replace(/fill="#[a-f0-9]+"/g, 'fill="#ffffff"');
const whiteLogo = await sharp(Buffer.from(logo), { density: 180 })
  .resize(392).png().toBuffer();
const overlay = `<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <linearGradient id="shade">
    <stop stop-color="#06182d" stop-opacity=".96"/>
    <stop offset=".6" stop-color="#06182d" stop-opacity=".05"/>
  </linearGradient>
  <rect width="1200" height="630" fill="url(#shade)"/>
  <rect x="64" y="350" width="65" height="5" fill="#ffb237"/>
  <text x="64" y="415" font-family="Arial, sans-serif" font-size="38" fill="white">Транспорт робе</text>
  <text x="64" y="468" font-family="Arial, sans-serif" font-size="30" fill="#ffb237">Србија и регион</text>
</svg>`;
await sharp('src/img/transport.jpg')
  .resize(1200, 630, { position: 'centre' })
  .composite([{ input: Buffer.from(overlay) }, { input: whiteLogo, left: 56, top: 103 }])
  .jpeg({ quality: 85, mozjpeg: true })
  .toFile('src/img/og-default.jpg');
