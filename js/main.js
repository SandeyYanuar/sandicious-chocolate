// ===== Pengaturan WhatsApp =====
// GANTI dengan nomor WhatsApp Sandicious (format 62..., tanpa + / spasi / angka 0 di depan)
const WA_NUMBER = '6281234567890';

function waLink(product, qty = 1) {
  const msg = product
    ? `Hi Sandicious, I'd like to order ${product} ×${qty}. Is it available?`
    : `Hi Sandicious, I'd like to order some chocolate. Could you share the menu?`;
  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
}

document.querySelectorAll('[data-wa]').forEach((el) => {
  el.href = waLink(el.dataset.product);
  el.target = '_blank';
  el.rel = 'noopener';
});

// ===== Header saat scroll =====
const header = document.getElementById('header');
const onScrollHeader = () => header.classList.toggle('scrolled', window.scrollY > 10);
onScrollHeader();
window.addEventListener('scroll', onScrollHeader, { passive: true });

// ===== Menu mobile =====
const toggle = document.getElementById('menuToggle');
const nav = document.getElementById('nav');
toggle.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
});
nav.querySelectorAll('a').forEach((a) =>
  a.addEventListener('click', () => {
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  })
);

// ===== Muncul saat di-scroll =====
const reveals = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        io.unobserve(e.target);
      }
    }),
    { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
  );
  reveals.forEach((el) => io.observe(el));
} else {
  reveals.forEach((el) => el.classList.add('visible'));
}

// ===== Parallax hero =====
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const layers = document.querySelectorAll('[data-parallax]');
if (!reduceMotion && layers.length) {
  let ticking = false;
  const update = () => {
    const y = window.scrollY;
    if (y < window.innerHeight * 1.2) {
      layers.forEach((el) => {
        el.style.transform = `translate3d(0, ${y * parseFloat(el.dataset.parallax)}px, 0)`;
      });
    }
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(update); ticking = true; }
  }, { passive: true });
}

// ===== Video mengikuti scroll (dipakai bagian cokelat terbelah & kotak hadiah) =====
// Setiap bagian: frame JPG f001.jpg ... di satu folder. Ubah `count` jika jumlah frame berubah.
function scrollVideo({ sectionId, canvasId, dir, count, bg, shiftFrom = 1, videoEnd = Math.min(1, shiftFrom + 0.05), exitFrom = null, exitBg = null }) {
  const section = document.getElementById(sectionId);
  const canvas = document.getElementById(canvasId);
  if (!section || !canvas) return;
  const ctx = canvas.getContext('2d');
  const steps = section.querySelectorAll('[data-from]');
  const frames = new Array(count);
  const rgb = bg.match(/\w\w/g).map((h) => parseInt(h, 16)).join(',');
  let current = -1;
  let shown = -1; // frame yang sedang tampil di canvas
  let shift = 0;
  let loaded = false;

  const src = (i) => `${dir}/f${String(i + 1).padStart(3, '0')}.jpg`;

  function loadFrames() {
    loaded = true;
    for (let i = 0; i < count; i++) {
      const img = new Image();
      img.decoding = 'async';
      // Gambar ulang jika frame ini lebih dekat ke posisi scroll daripada yang sedang tampil
      img.onload = () => {
        const c = Math.max(current, 0);
        if (shown < 0 || Math.abs(i - c) < Math.abs(shown - c)) draw(c, true);
      };
      img.src = src(i);
      frames[i] = img;
    }
  }

  const ready = (k) => { const f = frames[k]; return !!(f && f.complete && f.naturalWidth); };
  function nearestLoaded(i) {
    for (let d = 0; d < count; d++) {
      if (ready(i - d)) return i - d;
      if (ready(i + d)) return i + d;
    }
    return -1;
  }

  function draw(i, force) {
    if (!force && i === current) return;
    current = i;
    const k = nearestLoaded(i);
    if (k < 0) return;
    const img = frames[k];
    shown = k;
    const cw = canvas.width, ch = canvas.height;
    const iw = img.naturalWidth, ih = img.naturalHeight;
    // Desktop: penuhi layar. Layar tegak (HP): zoom sedang agar objek tetap terlihat.
    const portrait = cw / ch < 1;
    // `shift` (0..1) menggeser video ke kiri (desktop) / ke atas (HP) untuk memberi ruang panel produk
    const sx = portrait ? 0 : shift * cw * 0.22;
    const scale = portrait ? (cw / iw) * 1.9 : Math.max(cw / iw, ch / ih);
    const w = iw * scale, h = ih * scale;
    const x = (cw - w) / 2 - sx;
    const y = (ch - h) / 2 - (portrait ? shift * ch * 0.2 : 0);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, cw, ch);
    ctx.drawImage(img, x, y, w, h);
    if (sx > 0) {
      // Tepi kanan video yang terbuka saat bergeser dipudarkan ke warna latar
      const edge = x + w;
      const g = ctx.createLinearGradient(edge - cw * 0.25, 0, edge, 0);
      g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(1, bg);
      ctx.fillStyle = g; ctx.fillRect(edge - cw * 0.25, 0, cw - edge + cw * 0.25, ch);
    }
    if (portrait) {
      // Pudarkan tepi atas & bawah video ke warna latar agar menyatu
      const fade = h * 0.3;
      const top = ctx.createLinearGradient(0, y, 0, y + fade);
      top.addColorStop(0, bg); top.addColorStop(1, `rgba(${rgb},0)`);
      ctx.fillStyle = top; ctx.fillRect(0, y, cw, fade);
      const bot = ctx.createLinearGradient(0, y + h - fade, 0, y + h);
      bot.addColorStop(0, `rgba(${rgb},0)`); bot.addColorStop(1, bg);
      ctx.fillStyle = bot; ctx.fillRect(0, y + h - fade, cw, fade);
    }
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = canvas.clientWidth * dpr;
    canvas.height = canvas.clientHeight * dpr;
    draw(Math.max(current, 0), true);
  }

  function progress() {
    const r = section.getBoundingClientRect();
    const total = section.offsetHeight - window.innerHeight;
    return Math.min(1, Math.max(0, -r.top / total));
  }

  let ticking = false;
  function update() {
    ticking = false;
    // Mulai memuat frame saat pengunjung mendekati bagian ini (± 1,5 layar sebelumnya)
    if (!loaded && section.getBoundingClientRect().top < window.innerHeight * 2.5) loadFrames();
    const p = progress();
    // Video selesai sedikit sebelum akhir scroll agar ada jeda untuk membaca
    const vp = Math.min(1, p / videoEnd);
    const t = Math.min(1, Math.max(0, (p - shiftFrom) / (1 - shiftFrom || 1)));
    const newShift = t * t * (3 - 2 * t);
    const changed = newShift !== shift;
    shift = newShift;
    draw(Math.min(count - 1, Math.floor(vp * count)), changed);
    // Transisi keluar (sementara, sampai video penghubung cokelat→kotak tersedia):
    // video mengecil & turun ke bawah seolah masuk ke kotak di bagian berikutnya
    if (exitFrom !== null) {
      const e0 = Math.min(1, Math.max(0, (p - exitFrom) / (1 - exitFrom)));
      const e = e0 * e0;
      canvas.style.transform = e ? `translateY(${e * 38}%) scale(${1 - e * 0.55})` : '';
      canvas.style.opacity = e ? String(1 - e * 0.95) : '';
      canvas.classList.toggle('exiting', e0 > 0);
      // Latar berpindah warna (mis. cokelat → navy) menuju bagian berikutnya
      if (exitBg) {
        const a = bg.match(/\w\w/g).map((h) => parseInt(h, 16));
        const b = exitBg.match(/\w\w/g).map((h) => parseInt(h, 16));
        canvas.parentElement.style.background = e0 ? `rgb(${a.map((v, j) => Math.round(v + (b[j] - v) * e0)).join(',')})` : '';
      }
    }
    steps.forEach((el) => {
      el.classList.toggle('on', p >= parseFloat(el.dataset.from) && p < parseFloat(el.dataset.to));
    });
  }

  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(update); ticking = true; }
  }, { passive: true });
  window.addEventListener('resize', () => { resize(); update(); });
  resize();
  update();
}

// Satu video: close-up cokelat → patah (isian pistachio) → masuk kotak → kotak tertutup
scrollVideo({ sectionId: 'gift', canvasId: 'giftCanvas', dir: 'assets/story', count: 120, bg: '#15110e', shiftFrom: 0.82 });

// ===== Panel kotak hadiah: jumlah & link WhatsApp =====
(function giftPanel() {
  const qtyEl = document.getElementById('giftQty');
  const order = document.getElementById('giftOrder');
  if (!qtyEl || !order) return;
  let qty = 1;
  const render = () => {
    qtyEl.textContent = qty;
    order.href = waLink(order.dataset.product, qty);
  };
  document.querySelectorAll('[data-qty]').forEach((b) =>
    b.addEventListener('click', () => {
      qty = Math.min(20, Math.max(1, qty + Number(b.dataset.qty)));
      render();
    })
  );
  render();
})();
