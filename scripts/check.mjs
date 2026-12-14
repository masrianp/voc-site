// Self-check sebelum deploy: teks i18n valid, semua gambar ada, en.js sinkron.
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { extract } from './extract.mjs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const js = readFileSync(new URL('../assets/js/main.js', import.meta.url), 'utf8');
const src = extract(html);
assert.ok(Object.keys(src).length > 30, 'terlalu sedikit teks i18n, extractor rusak?');
for (const [k, v] of Object.entries(src)) assert.ok(v.length, `teks kosong: ${k}`);

// extractor harus menangkap semua atribut data-i18n
assert.equal((html.match(/\sdata-i18n="/g) || []).length, Object.keys(src).length, 'ada data-i18n yang tidak terbaca extractor');

const imgs = [...html.matchAll(/src="(assets\/img\/[^"]+)"/g)].map(m => m[1])
  .concat([...js.matchAll(/\['[^']+', '([a-z0-9-]+)', '/g)].map(m => `assets/img/${m[1]}.jpg`));
for (const p of imgs) assert.ok(existsSync(new URL(`../${p}`, import.meta.url)), `gambar hilang: ${p}`);

const enFile = new URL('../i18n/en.js', import.meta.url);
if (existsSync(enFile)) {
  const en = JSON.parse(readFileSync(enFile, 'utf8').replace(/^window\.VOC_EN\s*=\s*/, '').replace(/;\s*$/, ''));
  const missing = Object.keys(src).filter(k => !(k in en));
  if (missing.length) console.warn(`en.js belum punya ${missing.length} teks: ${missing.join(', ')} -> jalankan npm run translate`);
} else console.warn('i18n/en.js belum ada -> jalankan npm run translate');
console.log(`OK: ${Object.keys(src).length} teks, ${imgs.length} gambar.`);
