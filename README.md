# Sandicious — Halaman Promosi

Halaman promosi satu halaman untuk Sandicious, cokelat premium buatan tangan dari Jakarta. Saat halaman digulir, sebatang cokelat terbelah memperlihatkan isinya, lalu berganti menjadi kotak hadiah biru tua. Semua tombol pesan membuka WhatsApp dengan pesan yang sudah terisi nama produk dan jumlahnya.

**Lihat halamannya: [sandicious.newwie2801.workers.dev](https://sandicious.newwie2801.workers.dev)**

## Tangkapan layar

![Bagian atas halaman promosi Sandicious](screenshots/halaman.jpg)

## Isi halaman

- Pembuka "Melt Into Magic" dengan efek parallax
- Cerita cokelat terbelah yang mengikuti gulir: isi pistachio, dark chocolate 70%, dan cangkang yang lembut
- Kotak hadiah Sandicious Signature dengan pilihan jumlah dan tombol pesan
- Koleksi empat rasa: Dark 70%, Milk Velvet, Hazelnut Crunch, Salted Caramel
- Kisah Sandicious dan ulasan pelanggan
- Ajakan memesan lewat WhatsApp, alamat, dan media sosial

## Teknologi

HTML, CSS, dan JavaScript tanpa kerangka dan tanpa langkah build. Cerita cokelat terbelah berupa 120 frame JPG yang digambar ke `<canvas>` sesuai posisi gulir, dan frame mulai dimuat saat pengunjung mendekati bagian itu. Animasi muncul saat digulir memakai IntersectionObserver dan dimatikan bagi pengunjung yang memilih mengurangi gerakan. Situsnya dipublikasikan lewat Cloudflare Workers sebagai aset statis.

## Mengubah isi

Nomor WhatsApp diatur lewat `WA_NUMBER` di bagian atas `js/main.js` dan masih berisi nomor contoh. Alamat di bagian bawah halaman juga masih contoh. Nama, deskripsi, dan harga produk ada langsung di `index.html`. Jika jumlah frame cerita berubah, sesuaikan `count` di `js/main.js`.

## Menjalankan

Tidak perlu instalasi. Buka `index.html` di browser, atau jalankan server statis apa pun dari folder repo:

```bash
npx serve .
```

## Struktur

```
index.html        halaman promosi
css/style.css     gaya halaman
js/main.js        tautan WhatsApp, menu, animasi muncul, parallax, dan video mengikuti gulir
assets/           gambar pembuka dan close-up cokelat
assets/story/     120 frame cerita cokelat terbelah (f001.jpg …)
```
