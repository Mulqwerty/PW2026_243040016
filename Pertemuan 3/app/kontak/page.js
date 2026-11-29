const jamLayanan = [
  "Senin - Jumat: 08.00-17.00 WIB",
  "Sabtu: 09.00-14.00 WIB",
  "Minggu & Hari Libur: Tutup",
];

export default function KontakPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Kontak Pustakawan</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-semibold text-slate-900">Jam Layanan</h2>
          <ul className="mt-2 space-y-1 text-sm text-slate-600">
            {jamLayanan.map((jam) => (
              <li key={jam}>{jam}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-semibold text-slate-900">Kontak Pustakawan</h2>
          <p className="mt-2 text-sm text-slate-600">
            Email:{" "}
            <a
              href="mailto:pustakawan@example.com"
              className="font-medium text-slate-700 hover:underline"
            >
              pustakawan@example.com
            </a>{" "}
            (contoh)
          </p>
        </div>
      </div>
    </div>
  );
}
