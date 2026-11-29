// Generates the placeholder garment SVGs in assets/products/ from js/catalog.js.
// Run: node scripts/make-placeholders.mjs
// Replace the SVGs with real product photos (and update `image` in catalog.js) when you have them.
import fs from 'node:fs';
import vm from 'node:vm';

const ctx = {};
ctx.window = ctx;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../js/catalog.js', import.meta.url), 'utf8'), ctx);
const MC = ctx.MC;

const SIL = {
  tees: 'M72 22 L38 38 L12 82 L44 98 L56 80 L56 214 L144 214 L144 80 L156 98 L188 82 L162 38 L128 22 Q100 46 72 22Z',
  shirts: 'M70 20 L34 36 L8 150 L36 156 L56 78 L56 218 L144 218 L144 78 L164 156 L192 150 L166 36 L130 20 L100 34Z',
  hoodies: 'M66 30 L34 44 L8 170 L38 176 L56 96 L56 216 L144 216 L144 96 L162 176 L192 170 L166 44 L134 30Z',
  jackets: 'M66 18 L30 36 L4 180 L36 186 L54 86 L54 206 L146 206 L146 86 L164 186 L196 180 L170 36 L134 18 L100 30Z',
  pants: 'M56 14 H144 L152 216 H108 L100 80 L92 216 H48Z',
  shorts: 'M54 50 H146 L158 190 H106 L100 130 L94 190 H42Z'
};
const DETAIL = {
  tees: 'M72 22 Q100 46 128 22',
  shirts: 'M100 34 V218 M70 20 L100 42 L130 20 M84 58 L100 42 L116 58',
  hoodies: 'M72 32 Q100 58 128 32 M62 150 H138 L146 196 H54 Z',
  jackets: 'M100 30 V206 M54 198 H146 M62 136 h24 v34 h-24z M114 136 h24 v34 h-24z',
  pants: 'M56 30 H144 M100 30 V80',
  shorts: 'M54 66 H146 M100 66 V120'
};
function shade(hex, a) {
  const n = parseInt(hex.slice(1), 16), t = a < 0 ? 0 : 255, p = Math.abs(a);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round((t - v) * p + v));
  return '#' + ((1 << 24) + (c[0] << 16) + (c[1] << 8) + c[2]).toString(16).slice(1);
}
const out = new URL('../assets/products/', import.meta.url);
fs.mkdirSync(out, { recursive: true });
for (const p of MC.PRODUCTS) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -20 240 270" width="480" height="540">
<rect x="-20" y="-20" width="240" height="270" fill="#f4f1ec"/>
<path d="${SIL[p.cat]}" fill="${p.color}" stroke="${shade(p.color, -0.3)}" stroke-width="2" stroke-linejoin="round"/>
<path d="${DETAIL[p.cat]}" fill="none" stroke="${shade(p.color, -0.38)}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>\n`;
  fs.writeFileSync(new URL(p.id + '.svg', out), svg);
}
console.log('Wrote', MC.PRODUCTS.length, 'placeholder product images');
