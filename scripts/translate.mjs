// Terjemahkan teks ID -> EN lewat DeepL API, simpan ke i18n/en.js.
// Pakai: npm run translate          (hanya key yang belum ada di en.js)
//        npm run translate -- --all (terjemahkan ulang semua, timpa hasil edit manual)
//        npm run translate -- --dry (cek teks yang akan dikirim, tanpa API)
import { writeFileSync, existsSync, readFileSync } from 'node:fs';
import { extract } from './extract.mjs';

const src = extract();
const outFile = new URL('../i18n/en.js', import.meta.url);
const old = existsSync(outFile)
  ? JSON.parse(readFileSync(outFile, 'utf8').replace(/^window\.VOC_EN\s*=\s*/, '').replace(/;\s*$/, ''))
  : {};
const all = process.argv.includes('--all');
const todo = Object.keys(src).filter(k => all || !(k in old));
const chars = todo.reduce((n, k) => n + src[k].length, 0);
console.log(`${todo.length} teks (${chars} karakter) perlu diterjemahkan.`);
if (process.argv.includes('--dry')) { for (const k of todo) console.log(k, '=>', src[k]); process.exit(0); }
if (!todo.length) process.exit(0);

const key = process.env.DEEPL_API_KEY;
if (!key) { console.error('DEEPL_API_KEY belum diisi. Salin .env.example jadi .env lalu isi key dari deepl.com/your-account/keys'); process.exit(1); }
const host = key.endsWith(':fx') ? 'https://api-free.deepl.com' : 'https://api.deepl.com';

const result = { ...old };
for (let i = 0; i < todo.length; i += 50) {
  const batch = todo.slice(i, i + 50);
  const res = await fetch(`${host}/v2/translate`, {
    method: 'POST',
    headers: { Authorization: `DeepL-Auth-Key ${key}`, 'Content-Type': 'application/json' },
    // tag_handling html: tag <span translate="no"> (nama brand) tidak ikut diterjemahkan
    body: JSON.stringify({ text: batch.map(k => src[k]), source_lang: 'ID', target_lang: 'EN-US', tag_handling: 'html', formality: 'prefer_less' }),
  });
  if (!res.ok) { console.error(`DeepL error ${res.status}: ${await res.text()}`); process.exit(1); }
  const { translations } = await res.json();
  batch.forEach((k, j) => { result[k] = translations[j].text; });
}
for (const k of Object.keys(result)) if (!(k in src)) delete result[k]; // buang key yang sudah tidak ada di HTML
writeFileSync(outFile, `window.VOC_EN = ${JSON.stringify(result, null, 2)};\n`);
console.log(`Selesai. Cek ulang hasilnya di i18n/en.js sebelum dipublish.`);
