import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

type SystemRequirements = {
  os?: string;
  processor?: string;
  memory?: string;
  graphics?: string;
  storage?: string;
};

type Screenshot = {
  id: number;
  image: string;
};

type GameDetail = {
  id: number;
  title: string;
  thumbnail: string;
  status?: string;
  short_description: string;
  description: string;
  game_url: string;
  genre: string;
  platform: string;
  publisher: string;
  developer: string;
  release_date: string;
  minimum_system_requirements?: SystemRequirements | null;
  screenshots?: Screenshot[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isScreenshot(value: unknown): value is Screenshot {
  return (
    isRecord(value) &&
    typeof value.id === "number" &&
    typeof value.image === "string"
  );
}

function isGameDetail(value: unknown): value is GameDetail {
  return (
    isRecord(value) &&
    typeof value.id === "number" &&
    typeof value.title === "string" &&
    typeof value.thumbnail === "string" &&
    typeof value.short_description === "string" &&
    typeof value.description === "string" &&
    typeof value.game_url === "string" &&
    typeof value.genre === "string" &&
    typeof value.platform === "string" &&
    typeof value.publisher === "string" &&
    typeof value.developer === "string" &&
    typeof value.release_date === "string"
  );
}

export default async function HalamanDetailGame({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!/^[1-9]\d*$/.test(id)) notFound();

  const gameId = Number(id);
  if (!Number.isSafeInteger(gameId)) notFound();

  const response = await fetch(
    `https://www.freetogame.com/api/game?id=${gameId}`,
    {
      cache: "no-store",
    },
  );

  if (response.status === 404) notFound();
  if (!response.ok) {
    throw new Error(
      `Gagal mengambil detail game dari FreeToGame API (status ${response.status}).`,
    );
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error("Respons detail game bukan JSON yang valid.");
  }

  if (isRecord(payload) && payload.status === 0) {
    notFound();
  }

  if (!isGameDetail(payload)) {
    throw new Error("Format detail game dari API publik tidak sesuai.");
  }

  const reqs = isRecord(payload.minimum_system_requirements)
    ? (payload.minimum_system_requirements as SystemRequirements)
    : null;

  const screenshots = Array.isArray(payload.screenshots)
    ? payload.screenshots.filter(isScreenshot).slice(0, 4)
    : [];

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-8 sm:px-8 sm:py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/games"
          className="inline-flex rounded-full border border-slate-700 bg-slate-900 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-emerald-400 hover:text-emerald-300"
        >
          ← Kembali ke Katalog Game
        </Link>

        <a
          href={payload.game_url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex rounded-full bg-emerald-500 px-4 py-2 text-sm font-bold text-slate-950 transition hover:bg-emerald-400"
        >
          Buka Halaman Game ↗
        </a>
      </div>

      <article className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/80 shadow-lg">
        <div className="relative aspect-[16/8] w-full bg-slate-800">
          <Image
            src={payload.thumbnail}
            alt={payload.title}
            fill
            unoptimized
            sizes="(max-width: 896px) 100vw, 896px"
            className="object-cover"
          />
        </div>

        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-emerald-500/15 px-3 py-1 font-semibold text-emerald-300">
              {payload.genre}
            </span>
            <span className="rounded-full bg-slate-800 px-3 py-1 font-medium text-slate-300">
              {payload.platform}
            </span>
            {payload.status && (
              <span className="rounded-full bg-indigo-500/15 px-3 py-1 font-semibold text-indigo-300">
                Status: {payload.status}
              </span>
            )}
          </div>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white">
            {payload.title}
          </h1>

          <dl className="mt-5 grid gap-3 rounded-2xl border border-slate-800 bg-slate-950/70 p-4 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-xs text-slate-400">Developer</dt>
              <dd className="mt-1 font-semibold text-slate-100">
                {payload.developer}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-400">Publisher</dt>
              <dd className="mt-1 font-semibold text-slate-100">
                {payload.publisher}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-400">Tanggal Rilis</dt>
              <dd className="mt-1 font-semibold text-slate-100">
                {payload.release_date}
              </dd>
            </div>
          </dl>

          <section className="mt-6">
            <h2 className="text-lg font-bold text-white">Tentang Game</h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-7 text-slate-300">
              {payload.description}
            </p>
          </section>

          {reqs && (
            <section className="mt-8 border-t border-slate-800 pt-6">
              <h2 className="text-lg font-bold text-white">
                Spesifikasi Minimum
              </h2>
              <dl className="mt-3 grid gap-3 sm:grid-cols-2">
                {reqs.os && (
                  <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
                    <dt className="text-xs text-slate-400">Sistem Operasi</dt>
                    <dd className="mt-1 text-sm font-medium text-slate-200">
                      {reqs.os}
                    </dd>
                  </div>
                )}
                {reqs.processor && (
                  <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
                    <dt className="text-xs text-slate-400">Prosesor</dt>
                    <dd className="mt-1 text-sm font-medium text-slate-200">
                      {reqs.processor}
                    </dd>
                  </div>
                )}
                {reqs.memory && (
                  <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
                    <dt className="text-xs text-slate-400">RAM</dt>
                    <dd className="mt-1 text-sm font-medium text-slate-200">
                      {reqs.memory}
                    </dd>
                  </div>
                )}
                {reqs.graphics && (
                  <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
                    <dt className="text-xs text-slate-400">Kartu Grafis</dt>
                    <dd className="mt-1 text-sm font-medium text-slate-200">
                      {reqs.graphics}
                    </dd>
                  </div>
                )}
                {reqs.storage && (
                  <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5 sm:col-span-2">
                    <dt className="text-xs text-slate-400">Penyimpanan</dt>
                    <dd className="mt-1 text-sm font-medium text-slate-200">
                      {reqs.storage}
                    </dd>
                  </div>
                )}
              </dl>
            </section>
          )}

          {screenshots.length > 0 && (
            <section className="mt-8 border-t border-slate-800 pt-6">
              <h2 className="text-lg font-bold text-white">Tangkapan Layar</h2>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                {screenshots.map((shot) => (
                  <div
                    key={shot.id}
                    className="relative aspect-[16/9] overflow-hidden rounded-xl border border-slate-800 bg-slate-800"
                  >
                    <Image
                      src={shot.image}
                      alt={`Tangkapan layar ${payload.title}`}
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 100vw, 50vw"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </article>
    </main>
  );
}
