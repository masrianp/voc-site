{
// ---- Data: ubah di sini kalau ada video/event baru ----
const VIDEOS = [
  ['9yHk0fDFO4Y', 'mdc-r34', 'Car spotting di Morning Drivers Club (MDC) Januari 2026', '1:18:03'],
  ['960ZjGgh6tE', 'crew-mdc', 'Makin rame malah makin aneh ini vlognya | MDC Januari 2026', '45:08'],
  ['rBJzhmOmyPI', 'gtr-yearend', 'Ada keluarga GT-R | The Elite: Year End Meet Up', '15:47'],
  ['JKNcgogkDGE', 'horenyore', 'Pembukaan car meet 2026 | Hore Nyore Afternoon Meetup', '10:42'],
  ['y0luY_QBU_E', 'gjaw', 'Cuci mata di akhir tahun | GAIKINDO Jakarta Auto Week 2025', '36:36'],
  ['fdgPtJ6Lo6E', 'iamx-lbwk', 'LBWK-nya keren | Indonesia Modification & Lifestyle Expo 2025', '26:51'],
  ['HWc_6FSRo6I', 'iam', 'Gokil eventnya | International Automodified (IAM) Jakarta 2025', '31:23'],
  ['KBZ627HT99k', 'mclaren', 'McLaren lu warna apa? | Blackauto Battle Jakarta 2025', '12:16'],
];
const EVENTS = ['Morning Drivers Club (MDC)', 'Hore Nyore Afternoon Meetup', 'The Elite: Year End Meet Up',
  'GAIKINDO Jakarta Auto Week 2025', 'IMX 2025', 'IAM Jakarta 2025', 'Jakarta Auto Fest 3',
  'Blackauto Battle Jakarta 2025', 'Suddenly Meet Up Vol. 4', 'Indonesian Drift Series 2025',
  'Motomobi Karnaval 2025', 'Campus Auto Contest 2025', 'Ngaspal with HSR 2025'];

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const PLAY = '<svg viewBox="0 0 24 24" width="40%" height="40%"><path d="M8 5v14l11-7z" fill="#fff"/></svg>';

// ---- Bento video & stiker event (kartu "semua video" dan stiker "event kamu?" sudah ada di HTML) ----
$('.bento').insertAdjacentHTML('afterbegin', VIDEOS.map(([id, img, title, dur]) =>
  `<a class="vcard" href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener">
    <img src="assets/img/${img}.jpg" alt="" loading="lazy" width="1019" height="575">
    <span class="vplay" aria-hidden="true">${PLAY}</span>
    <div class="vmeta"><span class="mono">${dur}</span><h3>${esc(title)}</h3></div></a>`).join(''));
$('.stickers').insertAdjacentHTML('afterbegin', EVENTS.map((e, i) =>
  `<li translate="no" style="--r:${(i * 37) % 11 - 5}deg"><span class="stk s${i % 5}">${esc(e)}</span></li>`).join(''));

// ---- Pita berjalan: isinya judul lima format, ikut bahasa yang dipilih ----
function bands() {
  const words = $$('.bays h3').map(h => `<span>${esc(h.textContent.trim())}</span>`);
  $$('.band-track').forEach((t, k) => {
    const half = (k ? [...words].reverse() : words).join('').repeat(2);
    t.innerHTML = half + half; // dua bagian identik supaya geser -50% menyambung mulus
  });
}

// ---- Bahasa: teks Indonesia ada di HTML, teks Inggris dari i18n/en.js ----
const nodes = $$('[data-i18n]');
const orig = new Map(nodes.map(n => [n.dataset.i18n, n.innerHTML]));
let lang = 'id';
const toast = msg => { const t = $('.toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(() => t.hidden = true, 4000); };
function setLang(l, quiet) {
  if (l === 'en' && !window.VOC_EN) {
    if (!quiet) toast('Versi English belum tersedia (i18n/en.js tidak ditemukan).');
    return;
  }
  lang = l;
  for (const n of nodes) {
    const k = n.dataset.i18n;
    n.innerHTML = l === 'en' && window.VOC_EN[k] ? window.VOC_EN[k] : orig.get(k);
  }
  document.documentElement.lang = l;
  $$('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === l));
  try { localStorage.setItem('voc-lang', l); } catch {}
  buildOdo(false);
  bands();
}
$$('.lang button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));

// ---- Odometer: tiap digit di selnya sendiri, digit terakhir merah seperti odometer mobil ----
function buildOdo(animate) {
  for (const el of $$('.odo-n')) {
    const s = Number(el.dataset.n).toLocaleString(lang === 'en' ? 'en-US' : 'id-ID');
    el.setAttribute('aria-label', s);
    el.setAttribute('role', 'img');
    el.innerHTML = [...s].map(c => /\d/.test(c)
      ? `<span class="cell" aria-hidden="true"><span class="d" data-v="${c}">${'0123456789'.split('').map(x => `<span>${x}</span>`).join('')}</span></span>`
      : `<span class="sep" aria-hidden="true">${c}</span>`).join('');
    const roll = () => $$('.d', el).forEach(d => d.style.transform = `translateY(${-d.dataset.v * 1.05}em)`);
    if (animate && !reduced) requestAnimationFrame(() => requestAnimationFrame(roll)); else { $$('.d', el).forEach(d => d.style.transition = 'none'); roll(); }
  }
}
buildOdo(false);
$$('.odo-n .d').forEach(d => d.style.transform = 'translateY(0)');
const odoSeen = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { buildOdo(true); odoSeen.disconnect(); } }, {threshold: .4});
odoSeen.observe($('.odo'));

// ---- Mobil menikung di racing line, jalan saat kartu tikungan terlihat; klik untuk ulang ----
const line = $('#line'), car = $('#car'), total = line.getTotalLength();
const place = t => {
  const a = line.getPointAtLength(t * total), b = line.getPointAtLength(Math.min(total, t * total + 2));
  car.setAttribute('transform', `translate(${a.x} ${a.y}) rotate(${Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI})`);
};
function drive() {
  if (reduced) return place(.6);
  const start = performance.now(), dur = 2600, end = .74;
  const ease = x => x < .5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2;
  const tick = now => { const p = Math.min(1, (now - start) / dur); place(ease(p) * end); if (p < 1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}
place(reduced ? .6 : 0);
$('.track').addEventListener('click', drive);
const trackSeen = new IntersectionObserver(es => { if (es[0].isIntersecting) { drive(); trackSeen.disconnect(); } }, {threshold: .5});
trackSeen.observe($('.track-card'));

// ---- Nav: bayangan saat scroll, menu HP ----
const nav = $('.nav'), menuBtn = $('.menu-btn');
const setMenu = open => { nav.classList.toggle('open', open); menuBtn.setAttribute('aria-expanded', open); };
menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
$$('.nav nav a').forEach(a => a.addEventListener('click', () => setMenu(false)));
addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); } });
const onScroll = () => nav.classList.toggle('scrolled', scrollY > 8);
addEventListener('scroll', onScroll, {passive: true}); onScroll();

// ---- Video pembuka: miring 3D mengikuti kursor, ganti thumbnail dengan iframe YouTube saat diklik ----
const frame = $('.sr-frame');
if (!reduced && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  frame.addEventListener('pointermove', e => {
    if (frame.classList.contains('playing')) return;
    const r = frame.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    frame.style.transform = `perspective(1400px) rotateX(${(-y * 4).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg)`;
  });
  frame.addEventListener('pointerleave', () => frame.style.transform = '');
}
$('.sr-play').addEventListener('click', () => {
  frame.style.transform = '';
  frame.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${frame.dataset.yt}?autoplay=1&rel=0" title="Video YouTube VOC" allow="autoplay; encrypted-media; picture-in-picture; fullscreen"></iframe>`;
  frame.classList.add('playing');
  frame.querySelector('iframe').focus();
});

// ---- Muncul saat di-scroll. Setelah selesai, class dilepas supaya efek hover tiap elemen kembali normal ----
const rvEls = $$('.label, .big, .sec-head .sub, .hero-row > *, .odo > div, .why li, .vcard, .vall, .stickers, .grid-photos img, .dossier, .brief, .rows li, .track-card');
rvEls.forEach((el, i) => { el.classList.add('rv'); el.style.transitionDelay = `${(i % 4) * 70}ms`; });
const seen = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const el = e.target;
  el.classList.add('in');
  seen.unobserve(el);
  if (el.classList.contains('rv')) setTimeout(() => { el.classList.remove('rv'); el.style.transitionDelay = ''; }, 1300);
}), {threshold: .15, rootMargin: '0px 0px -8% 0px'});
rvEls.concat($('.wordmark')).forEach(el => seen.observe(el));

// ---- Salin email ----
$('.copy').addEventListener('click', async () => {
  const out = $('.copied');
  try { await navigator.clipboard.writeText('vocmitra@gmail.com'); out.textContent = lang === 'en' ? '✓ Copied' : '✓ Tersalin'; }
  catch { out.textContent = 'vocmitra@gmail.com'; }
});

// ---- Formulir: susun email lalu buka aplikasi email. Tidak ada data yang dikirim ke server ----
$('.brief').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.currentTarget, v = n => f.elements[n].value.trim(), en = lang === 'en';
  const need = f.querySelector('input[name=need]:checked').nextElementSibling.textContent.trim();
  const subject = (en ? 'Event coverage request: ' : 'Ajakan liputan: ') + (v('org') || v('name'));
  const body = [
    `${en ? 'Name' : 'Nama'}: ${v('name')}`,
    `Event/brand: ${v('org') || '-'}`,
    `${en ? 'Date & location' : 'Tanggal & lokasi'}: ${v('when') || '-'}`,
    `${en ? 'Need' : 'Kebutuhan'}: ${need}`,
    '', v('msg'),
  ].join('\n');
  location.href = `mailto:vocmitra@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  $('.form-status').textContent = en ? 'Opening your email app…' : 'Membuka aplikasi email kamu…';
});

// ---- Bahasa awal: ?lang=en atau pilihan terakhir ----
bands();
let pref = new URLSearchParams(location.search).get('lang');
try { pref = pref || localStorage.getItem('voc-lang'); } catch {}
if (pref === 'en') setLang('en', true);
}
