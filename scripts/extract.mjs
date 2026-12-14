// Ambil semua teks ber-data-i18n dari index.html (sumber teks Indonesia).
import { readFileSync } from 'node:fs';
export function extract(html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')) {
  const re = /<([a-z0-9]+)\b[^>]*?\sdata-i18n="([^"]+)"[^>]*>([\s\S]*?)<\/\1>/g;
  const out = {};
  for (const [, tag, key, inner] of html.matchAll(re)) {
    if (key in out) throw new Error(`Key dobel: ${key}`);
    if (new RegExp(`<${tag}[\\s>]`).test(inner)) throw new Error(`Elemen <${tag}> bersarang di ${key}, extractor bisa salah potong`);
    out[key] = inner.trim().replace(/\s+/g, ' ');
  }
  return out;
}
