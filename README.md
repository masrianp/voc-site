# Web company profile Vehicles On Corners (VOC)

Satu halaman statis: HTML + CSS + JS biasa, tanpa framework dan tanpa build.

## Buka di laptop

```bash
python3 -m http.server 8000     # lalu buka http://localhost:8000
```

Bisa juga double-click `index.html`, tapi lebih aman lewat server lokal.

## Yang biasa diubah

| Mau ganti | Lokasi |
|---|---|
| Teks Indonesia | langsung di `index.html` (elemen yang punya `data-i18n`) |
| Daftar video & event | array `VIDEOS` dan `EVENTS` di bagian atas `assets/js/main.js` |
| Angka statistik | atribut `data-n` di bagian "Jarak tempuh" di `index.html` |
| Foto | `assets/img/` (nama file sama = otomatis terganti) |
| Warna | variabel di bagian atas `assets/css/style.css` (biru logo `#0092CB`) |

Nama brand yang ga boleh ikut diterjemahkan dibungkus `<span translate="no">`.

## Versi English

Teks Inggris ada di `i18n/en.js`, satu key per teks `data-i18n`. Terjemahan saat ini ditulis langsung (bukan DeepL). Kalau teks Indonesia diubah, ubah juga key yang sama di `en.js`. `npm run check` memberi tahu kalau ada key yang belum diterjemahkan.

Opsional, pakai DeepL untuk teks baru:

1. Daftar DeepL API Free (gratis 500.000 karakter/bulan), lalu ambil key di halaman akun DeepL.
2. `cp .env.example .env`, lalu isi `DEEPL_API_KEY`. File `.env` jangan di-commit, udah masuk `.gitignore`.
3. `npm run translate -- --dry` untuk lihat teks yang bakal dikirim (sekitar 2.600 karakter).
4. `npm run translate` untuk membuat `i18n/en.js`.
5. Baca hasilnya. Kalau ada yang kaku, edit langsung di `en.js`. Run berikutnya cuma menerjemahkan teks baru, jadi editan manual lu aman. `--all` menimpa semuanya.

Butuh Node.js 20.6 atau lebih baru.

## Cek sebelum upload

```bash
npm run check
```

Script ini ngecek semua teks i18n terbaca, semua gambar ada, dan `en.js` sinkron.

## Deploy gratis ke GitHub Pages

```bash
git init && git add . && git commit -m "Web VOC v1"
gh repo create voc-site --public --source . --push
gh api -X POST repos/{owner}/voc-site/pages -f "source[branch]=main" -f "source[path]=/"
```

Web bakal jalan di `https://<username>.github.io/voc-site/`. Kalau nanti beli domain, tambahkan file `CNAME` berisi nama domainnya, lalu atur DNS sesuai petunjuk GitHub Pages.

## Masih sementara

- Foto di `assets/img/` diambil dari thumbnail YouTube VOC. Ganti pakai foto asli tim.
- Logo `assets/img/logo.png` diambil dari foto profil YouTube. Ganti pakai file asli (PNG transparan atau SVG).
- Jabatan Rian dan Bima masih "Kru VOC" (juga di `en.js`: "VOC crew").
- Angka statistik diambil pada Desember 2026, jadi perlu di-update manual sesekali.
