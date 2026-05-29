import sharp from 'sharp';
import { writeFileSync } from 'fs';

function svgIcon(size) {
  const r = Math.round(size * 0.22);
  const fontSize = Math.round(size * 0.52);
  const subSize = Math.round(size * 0.11);
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
  <rect width="${size}" height="${size}" rx="${r}" fill="#67558c"/>
  <text x="${size/2}" y="${size*0.54}" font-family="Georgia,serif" font-size="${fontSize}" font-weight="bold" fill="white" text-anchor="middle" dominant-baseline="middle">P</text>
  <text x="${size/2}" y="${size*0.83}" font-family="Arial,sans-serif" font-size="${subSize}" letter-spacing="2" fill="#d2bcfb" text-anchor="middle" dominant-baseline="middle">PAPERKEEP</text>
</svg>`);
}

for (const size of [192, 512]) {
  await sharp(svgIcon(size)).png().toFile(`public/pwa-${size}x${size}.png`);
  console.log(`Generated pwa-${size}x${size}.png`);
}
