// Turns the pictures we use (Fluent Emoji by Microsoft, MIT licence) into small image files. Needs Playwright.
import { createRequire } from 'node:module'; import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'; import { ITEMS, STICKERS, EXTRA } from '../src/items.js';
const { chromium } = createRequire(import.meta.url)(process.env.PW || 'playwright'), set = JSON.parse(readFileSync('node_modules/@iconify-json/fluent-emoji/icons.json'));
mkdirSync('static/art', { recursive: true }); const b = await chromium.launch(), p = await b.newPage();
let total = 0; for (const id of new Set([...ITEMS.map(i => i.id), ...STICKERS, ...EXTRA])) {
  const x = set.icons[id] || set.icons[set.aliases[id]?.parent]; if (!x) throw new Error('no picture ' + id);
  const w = x.width || set.width || 32, h = x.height || set.height || 32;
  const data = await p.evaluate(async svg => { const i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await i.decode(); const c = document.createElement('canvas'); c.width = c.height = 224; c.getContext('2d').drawImage(i, 0, 0, 224, 224); return c.toDataURL('image/webp', .86).split(',')[1]; }, `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="224" height="224" viewBox="0 0 ${w} ${h}">${x.body}</svg>`);
  const buf = Buffer.from(data, 'base64'); total += buf.length; writeFileSync(`static/art/${id}.webp`, buf);
}
console.log('pictures', Math.round(total / 1024), 'KB'); await b.close();
