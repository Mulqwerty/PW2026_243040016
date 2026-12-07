export default function LoadingKatalogGame() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-8 sm:px-8 sm:py-10">
      <p
        role="status"
        className="mb-6 text-sm font-semibold text-emerald-400 animate-pulse"
      >
        Sedang mengambil katalog game dari FreeToGame API...
      </p>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((item) => (
          <div
            key={item}
            className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70"
          >
            <div className="aspect-[16/9] w-full animate-pulse bg-slate-800" />
            <div className="space-y-3 p-5">
              <div className="h-4 w-24 animate-pulse rounded bg-slate-800" />
              <div className="h-5 w-3/4 animate-pulse rounded bg-slate-800" />
              <div className="h-12 w-full animate-pulse rounded bg-slate-800" />
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
