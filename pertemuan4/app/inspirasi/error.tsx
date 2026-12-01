"use client";

export default function ErrorInspirasi({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 items-center px-5 py-12 sm:px-8">
      <section className="w-full rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
        <p className="text-sm font-semibold uppercase tracking-wide text-red-700">
          Gagal memuat inspirasi resep
        </p>
        <h1 className="mt-2 text-xl font-bold text-stone-900">
          API publik tidak dapat diakses.
        </h1>
        <p className="mt-2 text-sm text-stone-600">{error.message}</p>
        <button
          type="button"
          onClick={() => retry()}
          className="mt-5 rounded-xl bg-red-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-800"
        >
          Coba muat ulang
        </button>
      </section>
    </main>
  );
}
