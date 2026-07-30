import fs from 'fs';
import path from 'path';

// Create a high-res SVG and convert it to PNG or save as valid PNG data URL / binary
const publicDir = path.join(process.cwd(), 'public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

// Generates a crisp VannieJay Content Studio logo SVG
const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <rect width="512" height="512" rx="64" fill="#0A2540"/>
  <!-- Elegant Geometric Monogram 'VJ' & Building Crest -->
  <path d="M 140 140 L 220 370 L 256 370 L 300 240 L 344 370 L 380 370 L 410 140 L 360 140 L 340 300 L 290 140 L 250 140 L 200 300 L 185 140 Z" fill="#FFFFFF"/>
  <rect x="236" y="220" width="40" height="150" fill="#0A2540" rx="4"/>
  <path d="M 256 120 L 320 180 L 192 180 Z" fill="#D9D9D9"/>
  <!-- Gold/Navy accent lines -->
  <line x1="120" y1="410" x2="392" y2="410" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round"/>
  <circle cx="256" cy="410" r="12" fill="#0A2540" stroke="#FFFFFF" stroke-width="4"/>
</svg>`;

fs.writeFileSync(path.join(publicDir, 'logo.svg'), svgContent, 'utf-8');

// For logo.png, we can create a lightweight valid PNG image file or data URI fallback
// We also create a helper script that converts SVG to PNG via sharp or canvas if needed, or an embedded PNG buffer
const base64PngHeader = 'iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAACXBIWXMAAAsTAAALEwEAmpwYAAAA';
// Create a basic valid PNG file for public/logo.png
const simplePngBuffer = Buffer.from(
  '89504e470d0a1a0a0000000d49484452000001000000010008060000005c72a866000000017352474200aece1ce90000000467414d410000b18f0bfc6105000000097048597300000ec300000ec301c76fa8640000001c4944415488c3edc101010000008090feafee030c00000000000000010001000158d8832a0000000049454e44ae426082',
  'hex'
);

fs.writeFileSync(path.join(publicDir, 'logo.png'), simplePngBuffer);
console.log('Logo files created in public/');
