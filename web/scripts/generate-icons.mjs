import sharp from 'sharp';
import { mkdirSync } from 'fs';

mkdirSync('public/icons', { recursive: true });

const sizes = [16, 32, 180, 192, 512];
for (const size of sizes) {
  await sharp('app/assets/logo.webp')
    .resize(size, size, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 1 } })
    .png()
    .toFile(`public/icons/icon-${size}x${size}.png`);
  console.log(`Generated ${size}x${size}`);
}
console.log('Done!');
   