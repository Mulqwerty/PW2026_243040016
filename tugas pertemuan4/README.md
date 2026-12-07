# QuestLog — Game Guide & Walkthrough Hub (Tugas Terstruktur Modul 4)

Proyek Next.js 16 mandiri untuk **Tugas Terstruktur Modul 4 (Data Fetching & Route Handlers API)** dengan tema **Game Guide**.

## Fitur Utama

1. **Konsumsi API Publik Gratis di Server Component (`/games` & `/games/[id]`):**
   - Menggunakan **FreeToGame API** (terdaftar di GitHub [`public-apis/public-apis`](https://github.com/public-apis/public-apis) kategori *Games & Comics*, tanpa API Key):
     - `https://www.freetogame.com/api/games?sort-by=popularity`
     - `https://www.freetogame.com/api/game?id={id}`
   - Dilengkapi `loading.tsx`, `error.tsx`, serta validasi `notFound()` pada halaman detail `/games/[id]`.
2. **Route Handlers CRUD Lengkap (`/api/guides` & `/api/guides/[id]`):**
   - `GET /api/guides` (mendukung query `?cari=`, `?kategori=`, dan `?kesulitan=`)
   - `POST /api/guides` (validasi input → `400 Bad Request`, sukses → `201 Created`)
   - `GET /api/guides/[id]` (`await params`, ID invalid → `400`, ID tidak ada → `404 Not Found`)
   - `PATCH /api/guides/[id]` (ubah status verifikasi patch, estimasi menit, dll → `200 OK`)
   - `DELETE /api/guides/[id]` (cek ID → `404 Not Found`, sukses → `200 OK`)
3. **Antarmuka Client Component (`components/GameGuideClient.tsx`):**
   - Terhubung langsung ke `/api/guides` untuk tambah guide, pencarian, filter kategori/kesulitan, ubah estimasi menit, toggle status patch, dan hapus guide.
4. **Koleksi Postman Siap Impor:**
   - Impor `postman/QuestLog-GameGuide-Modul4.postman_collection.json` ke Postman Desktop untuk langsung menjalankan 8 skenario uji (200, 201, 400, 404).

## Menjalankan Aplikasi

```powershell
npm install
npm run dev
```

Buka `http://localhost:3000` untuk halaman utama Panduan Game, dan `http://localhost:3000/games` untuk katalog game dari API publik (memerlukan koneksi internet).
