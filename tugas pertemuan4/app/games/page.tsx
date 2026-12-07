import Image from "next/image";
import Link from "next/link";

type FreeGameItem = {
  id: number;
  title: string;
  thumbnail: string;
  short_description: string;
  game_url: string;
  genre: string;
  platform: string;
  publisher: string;
  developer: string;
  release_date: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isFreeGameItem(value: unknown): value is FreeGameItem {
  return (
    isRecord(value) &&
    typeof value.id === "number" &&
    typeof value.title === "string" &&
    typeof value.thumbnail === "string" &&
    typeof value.short_description === "string" &&
    typeof value.game_url === "string" &&
    typeof value.genre === "string" &&
    typeof value.platform === "string" &&
    typeof value.publisher === "string" &&
    typeof value.developer === "string" &&
    typeof value.release_date === "string"
  );
}

export default async function HalamanKatalogGame() {
  const response = await fetch(
    "https://www.freetogame.com/api/games?sort-by=popularity",
    {
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error(
      `Gagal mengambil daftar game dari FreeToGame API (status ${response.status}).`,
    );
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error("Respons dari FreeToGame API bukan JSON yang valid.");
  }

  if (!Array.isArray(payload)) {
    throw new Error("Format daftar game dari API publik tidak sesuai.");
  }

  const daftarGame = payload.filter(isFreeGameItem).slice(0, 9);
  if (daftarGame.length === 0) {
    throw new Error("API publik tidak mengembalikan data game.");
  }

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-8 sm:px-8 sm:py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-400">
            Server Component · API Publik Gratis (GitHub public-apis)
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-white">
            Katalog Referensi Game Populer
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-400">
            Data diambil langsung di sisi server menggunakan{" "}
            <code className="rounded bg-slate-800 px-1.5 py-0.5 text-emerald-300">
              async/await fetch()
            </code>{" "}
            dari FreeToGame API (tanpa API Key). Klik kartu game untuk melihat
            detail dan spesifikasi minimumnya.
          </p>
        </div>

        <Link
          href="/"
          className="rounded-full border border-slate-700 bg-slate-900 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-emerald-400 hover:text-emerald-300"
        >
          ← Kembali ke Panduan Game
        </Link>
      </div>

      <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {daftarGame.map((game) => (
          <article
            key={game.id}
            className="flex flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/80 shadow-sm transition hover:border-emerald-500/50"
          >
            <div className="relative aspect-[16/9] w-full bg-slate-800">
              <Image
                src={game.thumbnail}
                alt={game.title}
                fill
                unoptimized
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover"
              />
            </div>

            <div className="flex flex-1 flex-col p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 font-semibold text-emerald-300">
                  {game.genre}
                </span>
                <span className="text-slate-400">{game.platform}</span>
              </div>

              <h2 className="mt-3 text-lg font-bold text-white">
                <Link
                  href={`/games/${game.id}`}
                  className="transition hover:text-emerald-400"
                >
                  {game.title}
                </Link>
              </h2>

              <p className="mt-2 line-clamp-3 flex-1 text-sm leading-6 text-slate-400">
                {game.short_description}
              </p>

              <div className="mt-4 flex items-center justify-between border-t border-slate-800 pt-3 text-xs text-slate-400">
                <span>{game.developer}</span>
                <Link
                  href={`/games/${game.id}`}
                  className="font-semibold text-emerald-400 transition hover:text-emerald-300"
                >
                  Lihat Detail →
                </Link>
              </div>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
