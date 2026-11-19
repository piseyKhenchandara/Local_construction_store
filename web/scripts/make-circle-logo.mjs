import sharp from 'sharp';
import { writeFileSync } from 'fs';

const size = 512;

const circleSvg = Buffer.from(
  `<svg width="${size}" height="${size}"><circle cx="${size/2}" cy="${size/2}" r="${size/2}" fill="white"/></svg>`
);

const result = await sharp('app/assets/logo.webp')
  .resize(size, size, { fit: 'cover', position: 'center' })
  .composite([{ input: circleSvg, blend: 'dest-in' }])
  .flatten({ background: { r: 255, g: 255, b: 255 } })
  .webp()
  .toBuffer();

writeFileSync('app/assets/logo-new.webp', result);
console.log('Done - saved as logo-new.webp, manually replace logo.webp');
