import Link from "next/link";

type Recipe = {
  id: number;
  name: string;
  cuisine: string;
  prepTimeMinutes: number;
  difficulty: string;
  rating: number;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isRecipe(value: unknown): value is Recipe {
  return (
    isRecord(value) &&
    typeof value.id === "number" &&
    typeof value.name === "string" &&
    typeof value.cuisine === "string" &&
    typeof value.prepTimeMinutes === "number" &&
    typeof value.difficulty === "string" &&
    typeof value.rating === "number"
  );
}

export default async function HalamanInspirasi() {
  const response = await fetch("https://dummyjson.com/recipes?limit=6", {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Gagal mengambil data resep dari API DummyJSON.");
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error("Respons API resep bukan JSON yang valid.");
  }

  if (!isRecord(payload) || !Array.isArray(payload.recipes)) {
    throw new Error("Format data resep dari API tidak sesuai.");
  }

  const recipes = payload.recipes.filter(isRecipe);
  if (recipes.length === 0) {
    throw new Error("API resep tidak mengembalikan data yang bisa ditampilkan.");
  }

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-8 sm:px-8 sm:py-10">
      <div className="mb-6 flex justify-end">
        <Link
          href="/"
          className="rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-stone-700 transition hover:border-amber-700 hover:text-amber-800"
        >
          ← Kembali ke katalog
        </Link>
      </div>

      <section className="mb-8 rounded-3xl bg-amber-900 px-6 py-8 text-white sm:px-10 sm:py-10">
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-amber-200">
          Data Fetching · Server Component
        </p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Inspirasi resep
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-amber-100 sm:text-base">
          Enam resep dimuat langsung dari API publik DummyJSON di server.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {recipes.map((recipe) => (
          <article
            key={recipe.id}
            className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
                {recipe.cuisine}
              </span>
              <span className="text-sm font-bold text-amber-700">
                {recipe.rating.toFixed(1)} / 5
              </span>
            </div>
            <h2 className="text-lg font-bold text-stone-900">
              <Link
                href={`/inspirasi/${recipe.id}`}
                className="transition hover:text-amber-800"
              >
                {recipe.name}
              </Link>
            </h2>
            <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-stone-100 pt-4 text-sm">
              <div>
                <dt className="text-stone-500">Persiapan</dt>
                <dd className="mt-1 font-semibold text-stone-800">
                  {recipe.prepTimeMinutes} menit
                </dd>
              </div>
              <div>
                <dt className="text-stone-500">Tingkat</dt>
                <dd className="mt-1 font-semibold text-stone-800">
                  {recipe.difficulty}
                </dd>
              </div>
            </dl>
          </article>
        ))}
      </section>
    </main>
  );
}
