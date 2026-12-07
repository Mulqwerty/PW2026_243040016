"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  isKategoriMenu,
  KATEGORI_MENU,
  type MenuKampus,
} from "@/lib/menuStore";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isMenuKampus(value: unknown): value is MenuKampus {
  return (
    isRecord(value) &&
    typeof value.id === "number" &&
    typeof value.nama === "string" &&
    isKategoriMenu(value.kategori) &&
    typeof value.harga === "number" &&
    typeof value.tersedia === "boolean"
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
    throw new Error("Respons server bukan JSON yang valid.");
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

function formatHarga(harga: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(harga);
}

export default function KatalogMenuClient() {
  const [daftarMenu, setDaftarMenu] = useState<MenuKampus[]>([]);
  const [cari, setCari] = useState("");
  const [filterKategori, setFilterKategori] = useState("Semua");
  const [nama, setNama] = useState("");
  const [kategoriBaru, setKategoriBaru] = useState<(typeof KATEGORI_MENU)[number]>("Kopi");
  const [harga, setHarga] = useState("");
  const [hargaEdit, setHargaEdit] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [sedangMenyimpan, setSedangMenyimpan] = useState(false);
  const [idSedangDiproses, setIdSedangDiproses] = useState<number | null>(null);
  const [pesan, setPesan] = useState("");
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let aktif = true;
    const controller = new AbortController();

    async function muatMenu() {
      setLoading(true);
      setError("");

      const params = new URLSearchParams();
      if (cari.trim()) params.set("cari", cari.trim());
      if (filterKategori !== "Semua") {
        params.set("kategori", filterKategori);
      }

      try {
        const query = params.toString();
        const payload = await requestApi(
          `/api/menu${query ? `?${query}` : ""}`,
          { signal: controller.signal },
        );

        if (
          !Array.isArray(payload.data) ||
          !payload.data.every(isMenuKampus)
        ) {
          throw new Error("Data menu dari server tidak valid.");
        }

        if (aktif) setDaftarMenu(payload.data);
      } catch (loadError) {
        if (aktif && !controller.signal.aborted) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Gagal memuat daftar menu.",
          );
        }
      } finally {
        if (aktif) setLoading(false);
      }
    }

    void muatMenu();
    return () => {
      aktif = false;
      controller.abort();
    };
  }, [cari, filterKategori, refreshKey]);

  async function tambahMenu(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPesan("");
    setError("");
    setSedangMenyimpan(true);

    try {
      await requestApi("/api/menu", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama,
          kategori: kategoriBaru,
          harga: Number(harga),
        }),
      });

      setNama("");
      setHarga("");
      setPesan("Menu baru berhasil ditambahkan.");
      setRefreshKey((key) => key + 1);
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Gagal menambahkan menu.",
      );
    } finally {
      setSedangMenyimpan(false);
    }
  }

  async function ubahKetersediaan(menu: MenuKampus) {
    setError("");
    setPesan("");
    setIdSedangDiproses(menu.id);

    try {
      await requestApi(`/api/menu/${menu.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tersedia: !menu.tersedia }),
      });
      setPesan(`Status ${menu.nama} berhasil diperbarui.`);
      setRefreshKey((key) => key + 1);
    } catch (updateError) {
      setError(
        updateError instanceof Error
          ? updateError.message
          : "Gagal memperbarui status menu.",
      );
    } finally {
      setIdSedangDiproses(null);
    }
  }

  async function ubahHarga(menu: MenuKampus) {
    const hargaBaru = Number(hargaEdit[menu.id] ?? menu.harga);
    if (!Number.isFinite(hargaBaru) || hargaBaru <= 0) {
      setError("Harga harus lebih dari 0.");
      setPesan("");
      return;
    }

    setError("");
    setPesan("");
    setIdSedangDiproses(menu.id);

    try {
      await requestApi(`/api/menu/${menu.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ harga: hargaBaru }),
      });
      setHargaEdit((current) => {
        const next = { ...current };
        delete next[menu.id];
        return next;
      });
      setPesan(`Harga ${menu.nama} berhasil diperbarui.`);
      setRefreshKey((key) => key + 1);
    } catch (updateError) {
      setError(
        updateError instanceof Error
          ? updateError.message
          : "Gagal memperbarui harga menu.",
      );
    } finally {
      setIdSedangDiproses(null);
    }
  }

  async function hapusMenu(menu: MenuKampus) {
    if (!window.confirm(`Hapus ${menu.nama} dari daftar menu?`)) return;

    setError("");
    setPesan("");
    setIdSedangDiproses(menu.id);

    try {
      await requestApi(`/api/menu/${menu.id}`, { method: "DELETE" });
      setPesan(`${menu.nama} berhasil dihapus.`);
      setRefreshKey((key) => key + 1);
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Gagal menghapus menu.",
      );
    } finally {
      setIdSedangDiproses(null);
    }
  }

  const totalTersedia = daftarMenu.filter((menu) => menu.tersedia).length;
  const totalHabis = daftarMenu.length - totalTersedia;

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-8 sm:px-8 sm:py-10">
      <section className="mb-8 rounded-3xl bg-stone-900 px-6 py-8 text-white sm:px-10 sm:py-10">
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-amber-300">
          Praktikum Web · Modul 4
        </p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Manajemen Menu Kopi Nusantara
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-stone-300 sm:text-base">
          Kelola katalog minuman dan camilan melalui Route Handler Next.js.
          Perubahan tersimpan sementara di memori server.
        </p>
      </section>

      <section className="mb-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-stone-500">Total menu</p>
          <p className="mt-2 text-3xl font-bold text-stone-900">
            {loading ? "..." : daftarMenu.length}
          </p>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-stone-500">Menu tersedia</p>
          <p className="mt-2 text-3xl font-bold text-emerald-700">
            {loading ? "..." : totalTersedia}
          </p>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-stone-500">Menu habis</p>
          <p className="mt-2 text-3xl font-bold text-amber-700">
            {loading ? "..." : totalHabis}
          </p>
        </div>
      </section>

      <section className="mb-8 grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(18rem,0.7fr)]">
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5">
            <h2 className="text-lg font-bold text-stone-900">Katalog menu</h2>
            <p className="mt-1 text-sm text-stone-500">
              Cari menu atau pilih kategori untuk menyaring daftar.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_12rem]">
            <label className="sr-only" htmlFor="cari-menu">
              Cari nama menu
            </label>
            <input
              id="cari-menu"
              type="search"
              value={cari}
              onChange={(event) => setCari(event.target.value)}
              placeholder="Contoh: latte"
              className="w-full rounded-xl border border-stone-300 px-4 py-3 text-sm outline-none transition focus:border-amber-700 focus:ring-2 focus:ring-amber-100"
            />
            <label className="sr-only" htmlFor="filter-kategori">
              Filter kategori
            </label>
            <select
              id="filter-kategori"
              value={filterKategori}
              onChange={(event) => setFilterKategori(event.target.value)}
              className="rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-amber-700 focus:ring-2 focus:ring-amber-100"
            >
              <option value="Semua">Semua kategori</option>
              {KATEGORI_MENU.map((kategori) => (
                <option key={kategori} value={kategori}>
                  {kategori}
                </option>
              ))}
            </select>
          </div>

          {pesan && (
            <p role="status" className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              {pesan}
            </p>
          )}
          {error && (
            <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
              {error}
            </p>
          )}

          {loading ? (
            <div className="mt-5 space-y-3" aria-label="Memuat menu">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-24 animate-pulse rounded-xl bg-stone-100"
                />
              ))}
            </div>
          ) : daftarMenu.length === 0 ? (
            <p className="mt-5 rounded-xl bg-stone-50 px-4 py-8 text-center text-sm text-stone-500">
              Tidak ada menu yang cocok dengan pencarian.
            </p>
          ) : (
            <ul className="mt-5 space-y-3">
              {daftarMenu.map((menu) => (
                <li
                  key={menu.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-stone-200 p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-stone-900">{menu.nama}</h3>
                      <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800">
                        {menu.kategori}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-stone-700">
                      {formatHarga(menu.harga)}
                    </p>
                    <p
                      className={`mt-1 text-xs font-medium ${
                        menu.tersedia ? "text-emerald-700" : "text-stone-500"
                      }`}
                    >
                      {menu.tersedia ? "Tersedia" : "Tidak tersedia"}
                    </p>
                  </div>
                  <div className="flex flex-col gap-2 sm:items-end">
                    <div className="flex flex-wrap gap-2">
                      <label className="sr-only" htmlFor={`harga-edit-${menu.id}`}>
                        Harga baru untuk {menu.nama}
                      </label>
                      <input
                        id={`harga-edit-${menu.id}`}
                        type="number"
                        min="1"
                        step="1"
                        value={hargaEdit[menu.id] ?? menu.harga}
                        onChange={(event) =>
                          setHargaEdit((current) => ({
                            ...current,
                            [menu.id]: event.target.value,
                          }))
                        }
                        aria-label={`Harga baru untuk ${menu.nama}`}
                        className="w-32 rounded-lg border border-stone-300 px-3 py-2 text-xs outline-none focus:border-amber-700 focus:ring-2 focus:ring-amber-100"
                      />
                      <button
                        type="button"
                        onClick={() => void ubahHarga(menu)}
                        disabled={idSedangDiproses === menu.id}
                        className="rounded-lg border border-amber-300 px-3 py-2 text-xs font-semibold text-amber-800 transition hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Ubah harga
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => void ubahKetersediaan(menu)}
                        disabled={idSedangDiproses === menu.id}
                        className="rounded-lg border border-stone-300 px-3 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {menu.tersedia ? "Tandai habis" : "Tandai tersedia"}
                      </button>
                      <button
                        type="button"
                        onClick={() => void hapusMenu(menu)}
                        disabled={idSedangDiproses === menu.id}
                        className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <form
          onSubmit={tambahMenu}
          className="h-fit rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6"
        >
          <h2 className="text-lg font-bold text-stone-900">Tambah menu</h2>
          <p className="mt-1 text-sm text-stone-500">
            Data baru dikirim ke <code className="text-amber-800">POST /api/menu</code>.
          </p>

          <label htmlFor="nama-menu" className="mt-5 block text-sm font-medium text-stone-700">
            Nama menu
          </label>
          <input
            id="nama-menu"
            required
            maxLength={80}
            value={nama}
            onChange={(event) => setNama(event.target.value)}
            placeholder="Contoh: Matcha Latte"
            className="mt-2 w-full rounded-xl border border-stone-300 px-4 py-3 text-sm outline-none transition focus:border-amber-700 focus:ring-2 focus:ring-amber-100"
          />

          <label htmlFor="kategori-menu" className="mt-4 block text-sm font-medium text-stone-700">
            Kategori
          </label>
          <select
            id="kategori-menu"
            value={kategoriBaru}
            onChange={(event) =>
              isKategoriMenu(event.target.value) &&
              setKategoriBaru(event.target.value)
            }
            className="mt-2 w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-amber-700 focus:ring-2 focus:ring-amber-100"
          >
            {KATEGORI_MENU.map((kategori) => (
              <option key={kategori} value={kategori}>
                {kategori}
              </option>
            ))}
          </select>

          <label htmlFor="harga-menu" className="mt-4 block text-sm font-medium text-stone-700">
            Harga (Rp)
          </label>
          <input
            id="harga-menu"
            required
            type="number"
            min="1"
            step="500"
            value={harga}
            onChange={(event) => setHarga(event.target.value)}
            placeholder="Contoh: 24000"
            className="mt-2 w-full rounded-xl border border-stone-300 px-4 py-3 text-sm outline-none transition focus:border-amber-700 focus:ring-2 focus:ring-amber-100"
          />

          <button
            type="submit"
            disabled={sedangMenyimpan}
            className="mt-5 w-full rounded-xl bg-amber-800 px-4 py-3 text-sm font-bold text-white transition hover:bg-amber-900 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {sedangMenyimpan ? "Menyimpan..." : "Simpan menu"}
          </button>
        </form>
      </section>

      <footer className="border-t border-stone-200 pt-5 text-sm text-stone-500">
        Endpoint yang dipakai: <code>GET</code>, <code>POST</code>,{" "}
        <code>PATCH</code>, dan <code>DELETE</code> pada <code>/api/menu</code>.
      </footer>
    </main>
  );
}
