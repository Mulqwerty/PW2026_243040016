# BacaKampus — Praktikum Web Modul 3

Aplikasi katalog perpustakaan mini yang mengikuti Bab C dan Latihan 1-2 Bab D pada modul Pengenalan Next.js 16 dan App Router. Aplikasi menggunakan data buku lokal dan tidak membutuhkan backend.

## Menjalankan aplikasi

Persyaratan: Node.js 20.9 atau lebih baru.

```bash
npm install
npm run dev
```

Buka http://localhost:3000. Jika port 3000 sedang dipakai, hentikan server lama atau gunakan port lain, misalnya `npm run dev -- --port 3001`.

## Rute

- `/` — beranda dan buku rekomendasi.
- `/tentang` — informasi ruang baca dan jam layanan.
- `/kontak` — jam layanan dan kontak pustakawan.
- `/buku` — katalog dengan status ketersediaan dan filter kategori Semua,
  Pemrograman, Web, UI/UX, Sistem, dan Umum.
- `/buku/clean-code` — contoh halaman detail dinamis. ID buku lainnya tersedia pada katalog.
- `/buku/tidak-ada` — contoh halaman 404 kustom.

## Konsep yang dipraktikkan

- App Router menggunakan `app/page.js`, `layout.js`, dan folder rute.
- Root layout menyediakan metadata, navbar, konten utama, dan footer.
- Nested layout di `app/buku/layout.js` menampilkan banner pada katalog dan detail buku.
- Navbar dan tombol simpan memakai Client Components karena membutuhkan `usePathname`, `useState`, dan `onClick`.
- Filter kategori katalog memakai Client Component dan `useState`, sedangkan halaman lain tetap berupa Server Components.
- Halaman detail menunggu `params` dengan `await`, membuat rute statis dari data lokal, dan memanggil `notFound()` untuk ID yang tidak dikenal.

Struktur proyek ini juga memenuhi persyaratan teknis Tugas Terstruktur Bab D: root dan nested layout, halaman statis, active link, dynamic route, halaman 404, serta Client Components.

## Validasi

```bash
npm run lint
npm run build
```

Laporan dan tangkapan layar Bab D tersedia di [Laporan Bab D](./Laporan%20Bab%20D.md).
