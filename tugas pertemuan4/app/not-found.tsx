import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 items-center px-5 py-16 text-center">
      <section className="w-full rounded-3xl border border-slate-800 bg-slate-900/80 p-8">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-emerald-400">
          404 · Tidak Ditemukan
        </p>
        <h1 className="mt-2 text-2xl font-extrabold text-white">
          Halaman atau data game tidak tersedia
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Pastikan ID game atau alamat halaman yang dibuka sudah benar.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-emerald-400"
          >
            Ke Panduan Game
          </Link>
          <Link
            href="/games"
            className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:border-emerald-400 hover:text-emerald-300"
          >
            Ke Katalog Game
          </Link>
        </div>
      </section>
    </main>
  );
}
