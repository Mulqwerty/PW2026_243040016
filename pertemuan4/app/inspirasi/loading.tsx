export default function LoadingInspirasi() {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-8 sm:px-8 sm:py-12">
      <p className="mb-5 text-sm font-semibold text-stone-600" role="status">
        Sedang mengambil resep dari API publik...
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((item) => (
          <div
            key={item}
            className="h-40 animate-pulse rounded-2xl bg-stone-200"
          />
        ))}
      </div>
    </main>
  );
}
