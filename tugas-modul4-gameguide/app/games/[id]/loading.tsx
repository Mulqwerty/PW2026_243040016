export default function LoadingDetailGame() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-8 sm:px-8 sm:py-10">
      <p
        role="status"
        className="mb-6 text-sm font-semibold text-emerald-400 animate-pulse"
      >
        Sedang memuat detail game dari FreeToGame API...
      </p>
      <div className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/70">
        <div className="aspect-[16/8] w-full animate-pulse bg-slate-800" />
        <div className="space-y-4 p-6 sm:p-8">
          <div className="h-8 w-1/2 animate-pulse rounded bg-slate-800" />
          <div className="h-20 w-full animate-pulse rounded bg-slate-800" />
          <div className="h-32 w-full animate-pulse rounded bg-slate-800" />
        </div>
      </div>
    </main>
  );
}
