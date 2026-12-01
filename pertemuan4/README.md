# Praktikum Web Modul 4 - Kopi Nusantara

Proyek Next.js untuk latihan Data Fetching dan Route Handlers.

## Menjalankan aplikasi

```powershell
npm install
npm run dev
```

Buka `http://localhost:3000` untuk mengelola katalog, atau `http://localhost:3000/inspirasi` untuk melihat resep dari DummyJSON. Halaman inspirasi memerlukan koneksi internet.

## Endpoint katalog

| Method | Endpoint | Kegunaan |
| --- | --- | --- |
| `GET` | `/api/menu` | Mengambil semua menu |
| `GET` | `/api/menu?cari=latte` | Mencari nama menu |
| `GET` | `/api/menu?kategori=Kopi` | Menyaring berdasarkan kategori |
| `POST` | `/api/menu` | Menambahkan menu |
| `GET` | `/api/menu/1` | Mengambil detail menu |
| `PATCH` | `/api/menu/1` | Memperbarui status atau harga |
| `DELETE` | `/api/menu/1` | Menghapus menu |

Contoh body JSON untuk Postman:

```json
{
  "nama": "Matcha Latte",
  "kategori": "Non-Kopi",
  "harga": 24000
}
```

`PATCH /api/menu/1` menerima contoh body `{"tersedia": false}` atau `{"harga": 25000}`. Gunakan `Content-Type: application/json` untuk request dengan body.

Data katalog disimpan sementara di memori server, bukan database; data akan kembali ke contoh awal setelah server dimulai ulang.
