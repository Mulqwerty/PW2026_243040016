import FilterBuku from "@/components/FilterBuku";
import { daftarBuku } from "@/data/buku";

export default function KatalogBukuPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Katalog Buku</h1>
      <p className="mt-1 text-sm text-slate-600">
        Pilih kategori untuk menyaring koleksi, lalu buka detail buku untuk
        melihat ringkasan dan lokasi raknya.
      </p>
      <FilterBuku daftarBuku={daftarBuku} />
    </div>
  );
}
