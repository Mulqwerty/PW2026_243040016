import Link from "next/link";
import { notFound } from "next/navigation";

type Recipe = {
  id: number;
  name: string;
  cuisine: string;
  ingredients: string[];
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
    Array.isArray(value.ingredients) &&
    value.ingredients.every((ingredient) => typeof ingredient === "string")
  );
}

export default async function HalamanDetailResep({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!/^[1-9]\d*$/.test(id)) notFound();

  const recipeId = Number(id);
  if (!Number.isSafeInteger(recipeId)) notFound();

  const response = await fetch(`https://dummyjson.com/recipes/${recipeId}`, {
    cache: "no-store",
  });

  if (response.status === 404) notFound();
  if (!response.ok) {
    throw new Error("Gagal mengambil detail resep dari API DummyJSON.");
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error("Respons detail resep bukan JSON yang valid.");
  }

  if (!isRecipe(payload)) {
    throw new Error("Format detail resep dari API tidak sesuai.");
  }

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-8 sm:px-8 sm:py-10">
      <div className="mb-6">
        <Link
          href="/inspirasi"
          className="inline-flex rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-stone-700 transition hover:border-amber-700 hover:text-amber-800"
        >
          ← Kembali ke inspirasi
        </Link>
      </div>

      <article className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-10">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-800">
          {payload.cuisine}
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
          {payload.name}
        </h1>
        <section className="mt-8 border-t border-stone-100 pt-6">
          <h2 className="text-xl font-bold text-stone-900">Bahan-bahan</h2>
          <ul className="mt-4 list-inside list-disc space-y-2 text-stone-700">
            {payload.ingredients.map((ingredient, index) => (
              <li key={`${ingredient}-${index}`}>{ingredient}</li>
            ))}
          </ul>
        </section>
      </article>
    </main>
  );
}
