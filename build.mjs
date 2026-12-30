import { build } from 'esbuild';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync, copyFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
const require = createRequire(import.meta.url);
const conf = JSON.parse(readFileSync('app.config.json'));
const edition = process.argv.find(a => a.startsWith('--edition='))?.slice(10) || 'store';
const out = process.argv.find(a => a.startsWith('--out='))?.slice(6) || 'www';
rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
await build({
  entryPoints: { app: 'src/app.jsx' }, bundle: true, minify: true, outdir: out, format: 'esm', target: ['chrome87', 'safari15'], external: ['*.woff2'],
  jsx: 'automatic', jsxImportSource: 'preact', legalComments: 'none',
  define: { __CONF__: JSON.stringify(conf), __PLAY__: String(edition === 'play'), __ULTRA__: String(edition === 'ultra') },
});
const f = join(dirname(require.resolve('@fontsource-variable/nunito/package.json')), 'files');
for (const s of ['cyrillic', 'cyrillic-ext', 'latin', 'latin-ext']) copyFileSync(join(f, `nunito-${s}-wght-normal.woff2`), join(out, `nunito-${s}.woff2`));
cpSync('static', out, { recursive: true });
writeFileSync(join(out, 'sw.js'), readFileSync('static/sw.js', 'utf8').replace('__ART__', JSON.stringify(readdirSync('static/art').map(f => 'art/' + f))).replace('__VERSION__', `${conf.version}-${Date.now()}`));
for (const k of ['developer', 'supportEmail', 'privacyUrl', ...(edition !== 'store' ? [] : ['buyMonthUrl', 'buyYearUrl'])]) if (!conf[k]) console.warn(`! app.config.json: "${k}" is empty`);
console.log(`built ${out} (${edition})`);
