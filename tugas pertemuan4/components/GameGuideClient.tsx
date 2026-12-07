"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import {
  isKategoriGuide,
  isTingkatKesulitan,
  KATEGORI_GUIDE,
  TINGKAT_KESULITAN,
  type GameGuide,
  type KategoriGuide,
  type TingkatKesulitan,
} from "@/lib/guideStore";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isGameGuide(value: unknown): value is GameGuide {
  return (
    isRecord(value) &&
    typeof value.id === "number" &&
    typeof value.judul === "string" &&
    typeof value.game === "string" &&
    isKategoriGuide(value.kategori) &&
    isTingkatKesulitan(value.kesulitan) &&
    typeof value.estimasiMenit === "number" &&
    typeof value.ringkasan === "string" &&
    typeof value.terverifikasi === "boolean"
  );
}

async function requestApi(
  url: string,
  options?: RequestInit,
): Promise<Record<string, unknown>> {
  const response = await fetch(url, options);
  let payload: unknown;

  try {
    payload = await response.json();
  } catch {
    throw new Error("Respons server bukan format JSON yang valid.");
  }

  if (!isRecord(payload)) {
    throw new Error("Format respons server tidak sesuai.");
  }

  if (!response.ok) {
    throw new Error(
      typeof payload.pesan === "string"
        ? payload.pesan
        : `Permintaan gagal (${response.status}).`,
    );
  }

  return payload;
}

const KESULITAN_BADGE: Record<TingkatKesulitan, string> = {
  Pemula: "bg-sky-500/15 text-sky-300 ring-sky-500/30",
  Menengah: "bg-amber-500/15 text-amber-300 ring-amber-500/30",
  Pro: "bg-rose-500/15 text-rose-300 ring-rose-500/30",
};

export default function GameGuideClient() {
  const [daftarGuide, setDaftarGuide] = useState<GameGuide[]>([]);
  const [cari, setCari] = useState("");
  const [filterKategori, setFilterKategori] = useState("Semua");
  const [filterKesulitan, setFilterKesulitan] = useState("Semua");

  const [judul, setJudul] = useState("");
  const [game, setGame] = useState("");
  const [kategori, setKategori] = useState<KategoriGuide>("Walkthrough");
  const [kesulitan, setKesulitan] = useState<TingkatKesulitan>("Pemula");
  const [estimasiMenit, setEstimasiMenit] = useState("");
  const [ringkasan, setRingkasan] = useState("");

  const [menitEdit, setMenitEdit] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [sedangMenyimpan, setSedangMenyimpan] = useState(false);
  const [idSedangDiproses, setIdSedangDiproses] = useState<number | null>(null);
  const [pesan, setPesan] = useState("");
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let aktif = true;
    const controller = new AbortController();

    async function muatGuide() {
      setLoading(true);
      setError("");

      const params = new URLSearchParams();
      if (cari.trim()) params.set("cari", cari.trim());
      if (filterKategori !== "Semua") params.set("kategori", filterKategori);
      if (filterKesulitan !== "Semua") params.set("kesulitan", filterKesulitan);

      try {
        const query = params.toString();
        const payload = await requestApi(
          `/api/guides${query ? `?${query}` : ""}`,
          { signal: controller.signal },
        );

        if (
          !Array.isArray(payload.data) ||
          !payload.data.every(isGameGuide)
        ) {
          throw new Error("Data guide dari server tidak valid.");
        }

        if (aktif) setDaftarGuide(payload.data);
      } catch (loadError) {
        if (aktif && !controller.signal.aborted) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Gagal memuat daftar game guide.",
          );
        }
      } finally {
        if (aktif) setLoading(false);
      }
    }

    void muatGuide();
    return () => {
      aktif = false;
      controller.abort();
    };
  }, [cari, filterKategori, filterKesulitan, refreshKey]);

  async function handleTambahGuide(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPesan("");
    setError("");
    setSedangMenyimpan(true);

    try {
      await requestApi("/api/guides", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          judul,
          game,
          kategori,
          kesulitan,
          estimasiMenit: Number(estimasiMenit),
          ringkasan,
        }),
      });

      setJudul("");
      setGame("");
      setEstimasiMenit("");
      setRingkasan("");
      setPesan("Game guide baru berhasil ditambahkan.");
      setRefreshKey((key) => key + 1);
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Gagal menambahkan game guide.",
      );
    } finally {
      setSedangMenyimpan(false);
    }
  }

  async function handleToggleVerifikasi(guide: GameGuide) {
    setPesan("");
    setError("");
    setIdSedangDiproses(guide.id);

    try {
      await requestApi(`/api/guides/${guide.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ terverifikasi: !guide.terverifikasi }),
      });

      setPesan(
        `Status patch "${guide.judul}" diubah menjadi ${!guide.terverifikasi ? "Terverifikasi" : "Perlu Update"}.`,
      );
      setRefreshKey((key) => key + 1);
    } catch (updateError) {
      setError(
        updateError instanceof Error
          ? updateError.message
          : "Gagal memperbarui status guide.",
      );
    } finally {
      setIdSedangDiproses(null);
    }
  }

  async function handleUbahEstimasi(guide: GameGuide) {
    const nilaiBaru = Number(menitEdit[guide.id] ?? guide.estimasiMenit);
    if (!Number.isInteger(nilaiBaru) || nilaiBaru <= 0) {
      setError("Estimasi menit harus berupa bilangan bulat lebih dari 0.");
      setPesan("");
      return;
    }

    setPesan("");
    setError("");
    setIdSedangDiproses(guide.id);

    try {
      await requestApi(`/api/guides/${guide.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estimasiMenit: nilaiBaru }),
      });

      setMenitEdit((current) => {
        const next = { ...current };
        delete next[guide.id];
        return next;
      });
      setPesan(`Estimasi waktu "${guide.judul}" diperbarui ke ${nilaiBaru} menit.`);
      setRefreshKey((key) => key + 1);
    } catch (updateError) {
      setError(
        updateError instanceof Error
          ? updateError.message
          : "Gagal memperbarui estimasi menit.",
      );
    } finally {
      setIdSedangDiproses(null);
    }
  }

  async function handleHapus(guide: GameGuide) {
    if (!window.confirm(`Hapus guide "${guide.judul}"?`)) return;

    setPesan("");
    setError("");
    setIdSedangDiproses(guide.id);

    try {
      await requestApi(`/api/guides/${guide.id}`, { method: "DELETE" });
      setPesan(`Guide "${guide.judul}" berhasil dihapus.`);
      setRefreshKey((key) => key + 1);
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Gagal menghapus guide.",
      );
    } finally {
      setIdSedangDiproses(null);
    }
  }

  const totalTerverifikasi = daftarGuide.filter(
    (item) => item.terverifikasi,
  ).length;
  const totalPerluUpdate = daftarGuide.length - totalTerverifikasi;

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-8 sm:px-8 sm:py-10">
      {/* Hero Banner */}
      <section className="mb-8 rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/50 p-6 shadow-lg sm:p-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-emerald-400">
              Tugas Terstruktur · Modul 4 Next.js 16
            </p>
            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              QuestLog — Pusat Game Guide &amp; Strategi
            </h1>
            <p className="mt-3 text-sm leading-6 text-slate-300 sm:text-base">
              Tulis, cari, perbarui, dan kelola panduan boss, build karakter,
              serta walkthrough game melalui Route Handlers{" "}
              <code className="rounded bg-slate-800 px-1.5 py-0.5 text-emerald-300">
                /api/guides
              </code>
              . Jelajahi juga katalog game gratis langsung dari API publik.
            </p>
          </div>
          <Link
            href="/games"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-emerald-400"
          >
            Jelajahi Katalog Game (API Publik) →
          </Link>
        </div>
      </section>

      {/* Ringkasan KPI */}
      <section className="mb-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Total Guide
          </p>
          <p className="mt-2 text-3xl font-extrabold text-white">
            {loading ? "..." : daftarGuide.length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Patch Terbaru
          </p>
          <p className="mt-2 text-3xl font-extrabold text-emerald-400">
            {loading ? "..." : totalTerverifikasi}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Perlu Update
          </p>
          <p className="mt-2 text-3xl font-extrabold text-amber-400">
            {loading ? "..." : totalPerluUpdate}
          </p>
        </div>
      </section>

      {/* Konten Utama: Daftar Guide + Form Tambah */}
      <section className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(19rem,0.65fr)]">
        {/* Kolom Kiri: Filter & Daftar Guide */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 sm:p-6">
          <div className="mb-5">
            <h2 className="text-lg font-bold text-white">Daftar Game Guide</h2>
            <p className="mt-1 text-sm text-slate-400">
              Cari berdasarkan judul, nama game, atau saring menurut kategori
              dan tingkat kesulitan.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_10.5rem_10rem]">
            <label className="sr-only" htmlFor="cari-guide">
              Cari panduan game
            </label>
            <input
              id="cari-guide"
              type="search"
              value={cari}
              onChange={(event) => setCari(event.target.value)}
              placeholder="Cari game atau judul, mis. Elden Ring..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-emerald-400"
            />

            <label className="sr-only" htmlFor="filter-kategori">
              Filter kategori
            </label>
            <select
              id="filter-kategori"
              value={filterKategori}
              onChange={(event) => setFilterKategori(event.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-200 outline-none transition focus:border-emerald-400"
            >
              <option value="Semua">Semua Kategori</option>
              {KATEGORI_GUIDE.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <label className="sr-only" htmlFor="filter-kesulitan">
              Filter kesulitan
            </label>
            <select
              id="filter-kesulitan"
              value={filterKesulitan}
              onChange={(event) => setFilterKesulitan(event.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-200 outline-none transition focus:border-emerald-400"
            >
              <option value="Semua">Semua Level</option>
              {TINGKAT_KESULITAN.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
          </div>

          {pesan && (
            <p
              role="status"
              className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300"
            >
              {pesan}
            </p>
          )}
          {error && (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
            >
              {error}
            </p>
          )}

          {loading ? (
            <div className="mt-5 space-y-3" aria-label="Memuat daftar guide">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-36 animate-pulse rounded-2xl bg-slate-800/70"
                />
              ))}
            </div>
          ) : daftarGuide.length === 0 ? (
            <p className="mt-5 rounded-2xl border border-dashed border-slate-700 bg-slate-950/60 px-4 py-10 text-center text-sm text-slate-400">
              Tidak ada game guide yang cocok dengan pencarian atau filter.
            </p>
          ) : (
            <ul className="mt-5 space-y-4">
              {daftarGuide.map((guide) => (
                <li
                  key={guide.id}
                  className="rounded-2xl border border-slate-800 bg-slate-950/70 p-5 transition hover:border-slate-700"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-indigo-500/15 px-2.5 py-1 text-xs font-semibold text-indigo-300 ring-1 ring-indigo-500/30">
                        {guide.game}
                      </span>
                      <span className="rounded-full bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-300">
                        {guide.kategori}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${KESULITAN_BADGE[guide.kesulitan]}`}
                      >
                        {guide.kesulitan}
                      </span>
                    </div>

                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        guide.terverifikasi
                          ? "bg-emerald-500/15 text-emerald-300"
                          : "bg-amber-500/15 text-amber-300"
                      }`}
                    >
                      {guide.terverifikasi ? "Patch Terbaru" : "Perlu Update"}
                    </span>
                  </div>

                  <h3 className="mt-3 text-base font-bold text-white">
                    {guide.judul}
                  </h3>
                  <p className="mt-1.5 text-sm leading-6 text-slate-400">
                    {guide.ringkasan}
                  </p>
                  <p className="mt-2 text-xs font-semibold text-slate-300">
                    Estimasi baca/run: {guide.estimasiMenit} menit
                  </p>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <label
                        className="sr-only"
                        htmlFor={`menit-edit-${guide.id}`}
                      >
                        Estimasi menit baru untuk {guide.judul}
                      </label>
                      <input
                        id={`menit-edit-${guide.id}`}
                        type="number"
                        min="1"
                        step="1"
                        value={menitEdit[guide.id] ?? guide.estimasiMenit}
                        onChange={(event) =>
                          setMenitEdit((current) => ({
                            ...current,
                            [guide.id]: event.target.value,
                          }))
                        }
                        className="w-24 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white outline-none focus:border-emerald-400"
                      />
                      <button
                        type="button"
                        onClick={() => void handleUbahEstimasi(guide)}
                        disabled={idSedangDiproses === guide.id}
                        className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/20 disabled:opacity-50"
                      >
                        Ubah Menit (PATCH)
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => void handleToggleVerifikasi(guide)}
                        disabled={idSedangDiproses === guide.id}
                        className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-slate-800 disabled:opacity-50"
                      >
                        {guide.terverifikasi
                          ? "Tandai Perlu Update"
                          : "Tandai Patch Terbaru"}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleHapus(guide)}
                        disabled={idSedangDiproses === guide.id}
                        className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20 disabled:opacity-50"
                      >
                        Hapus (DELETE)
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Kolom Kanan: Form Tambah Guide */}
        <form
          onSubmit={handleTambahGuide}
          className="h-fit rounded-2xl border border-slate-800 bg-slate-900/80 p-5 sm:p-6"
        >
          <h2 className="text-lg font-bold text-white">Tambah Guide Baru</h2>
          <p className="mt-1 text-xs text-slate-400">
            Mengirim data JSON ke{" "}
            <code className="text-emerald-400">POST /api/guides</code>
          </p>

          <label
            htmlFor="judul-guide"
            className="mt-4 block text-xs font-semibold uppercase tracking-wider text-slate-300"
          >
            Judul Panduan
          </label>
          <input
            id="judul-guide"
            required
            maxLength={120}
            value={judul}
            onChange={(event) => setJudul(event.target.value)}
            placeholder="Mis. Cara Kalahkan Boss Margit Level 20"
            className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-emerald-400"
          />

          <label
            htmlFor="nama-game"
            className="mt-4 block text-xs font-semibold uppercase tracking-wider text-slate-300"
          >
            Nama Game
          </label>
          <input
            id="nama-game"
            required
            maxLength={80}
            value={game}
            onChange={(event) => setGame(event.target.value)}
            placeholder="Mis. Genshin Impact / Valorant"
            className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-emerald-400"
          />

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="kategori-guide"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
              >
                Kategori
              </label>
              <select
                id="kategori-guide"
                value={kategori}
                onChange={(event) =>
                  isKategoriGuide(event.target.value) &&
                  setKategori(event.target.value)
                }
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-200 outline-none focus:border-emerald-400"
              >
                {KATEGORI_GUIDE.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="kesulitan-guide"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
              >
                Kesulitan
              </label>
              <select
                id="kesulitan-guide"
                value={kesulitan}
                onChange={(event) =>
                  isTingkatKesulitan(event.target.value) &&
                  setKesulitan(event.target.value)
                }
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-200 outline-none focus:border-emerald-400"
              >
                {TINGKAT_KESULITAN.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <label
            htmlFor="estimasi-menit"
            className="mt-4 block text-xs font-semibold uppercase tracking-wider text-slate-300"
          >
            Estimasi Waktu (Menit)
          </label>
          <input
            id="estimasi-menit"
            required
            type="number"
            min="1"
            step="1"
            value={estimasiMenit}
            onChange={(event) => setEstimasiMenit(event.target.value)}
            placeholder="Mis. 10"
            className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-emerald-400"
          />

          <label
            htmlFor="ringkasan-guide"
            className="mt-4 block text-xs font-semibold uppercase tracking-wider text-slate-300"
          >
            Ringkasan Strategi
          </label>
          <textarea
            id="ringkasan-guide"
            required
            rows={4}
            maxLength={320}
            value={ringkasan}
            onChange={(event) => setRingkasan(event.target.value)}
            placeholder="Tuliskan poin strategi utama atau langkah penting..."
            className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-emerald-400"
          />

          <button
            type="submit"
            disabled={sedangMenyimpan}
            className="mt-5 w-full rounded-xl bg-emerald-500 px-4 py-3 text-sm font-bold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {sedangMenyimpan ? "Menyimpan..." : "+ Simpan Guide"}
          </button>
        </form>
      </section>
    </main>
  );
}
