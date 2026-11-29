# Laporan Singkat Bab D — BacaKampus

## Pemeriksaan kriteria

| Kriteria | Hasil |
|---|---|
| Latihan 1: halaman `/kontak`, jam layanan, kontak pustakawan, dan tautan navbar | Terpenuhi |
| Latihan 1: uji `/buku/tidak-ada` | Terpenuhi; halaman 404 kustom tampil |
| Latihan 2: `FilterBuku.jsx` memakai `'use client'` dan `useState` | Terpenuhi |
| Filter kategori Semua, Pemrograman, Web, UI/UX, Sistem, dan Umum | Terpenuhi |
| Root layout dan active link dengan `usePathname` | Terpenuhi |
| Minimal tiga halaman statis | Terpenuhi: `/`, `/tentang`, `/buku`, dan `/kontak` |
| Nested layout | Terpenuhi: `app/buku/layout.js` |
| Dynamic route `[id]` memakai `await params` dan `notFound()` | Terpenuhi |
| Client Component hanya pada komponen interaktif | Terpenuhi: navbar, filter, dan tombol simpan |
| Screenshot halaman, termasuk 404 | Terlampir di bawah |

## Tangkapan layar

### Beranda (`/`)

![Halaman beranda](./bukti/beranda.png)

### Katalog (`/buku`)

![Halaman katalog buku](./bukti/katalog.png)

### Filter Pemrograman

![Katalog setelah filter Pemrograman dipilih](./bukti/filter-pemrograman.png)

### Tentang (`/tentang`)

![Halaman tentang](./bukti/tentang.png)

### Kontak (`/kontak`)

![Halaman kontak](./bukti/kontak.png)

### Detail buku (`/buku/clean-code`)

![Halaman detail buku](./bukti/detail-buku.png)

### 404 (`/buku/tidak-ada`)

![Halaman 404](./bukti/404.png)

## Validasi

- `npm run lint` — berhasil.
- `npm run build` — berhasil.

Catatan: alamat email pustakawan pada halaman kontak adalah contoh dan perlu diganti dengan kontak resmi bila tersedia.
