// Draws the app icons from the snail, so they always match the game. Needs Playwright.
import { createRequire } from 'node:module'; import { mkdirSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)(process.env.PW || 'playwright'), b = await chromium.launch(), p = await b.newPage();
import { icon } from './icon-html.mjs';
const shot = async (path, s, html, t) => { await p.setViewportSize({ width: s, height: s }); await p.setContent(`<style>*{margin:0}svg{display:block}</style>${html}`); await p.screenshot({ path, omitBackground: !!t }); };
await shot('static/icon-192.png', 192, icon(192, .82, 44), 1); await shot('static/icon-512.png', 512, icon(512, .82, 0)); await shot('static/icon-maskable.png', 512, icon(512, .62, 0));
const res = 'android/app/src/main/res'; for (const [d, k] of [['mdpi', 1], ['hdpi', 1.5], ['xhdpi', 2], ['xxhdpi', 3], ['xxxhdpi', 4]]) { mkdirSync(`${res}/mipmap-${d}`, { recursive: true }); await shot(`${res}/mipmap-${d}/ic_launcher.png`, 48 * k, icon(48 * k, .82, 11 * k), 1); await shot(`${res}/mipmap-${d}/ic_launcher_round.png`, 48 * k, icon(48 * k, .74, 24 * k), 1); await shot(`${res}/mipmap-${d}/ic_launcher_foreground.png`, 108 * k, icon(108 * k, .56, 0, true), 1); }
await b.close();
