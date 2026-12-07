"use client";

export default function ErrorKatalogGame({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 items-center px-5 py-12 sm:px-8">
      <section className="w-full rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-rose-300">
          Gagal Memuat API Publik
        </p>
        <h1 className="mt-2 text-xl font-bold text-white">
          Katalog game tidak dapat diakses saat ini.
        </h1>
        <p className="mt-2 text-sm text-rose-200">{error.message}</p>
        <button
          type="button"
          onClick={() => retry()}
          className="mt-5 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-500"
        >
          Coba Muat Ulang
        </button>
      </section>
    </main>
  );
}
