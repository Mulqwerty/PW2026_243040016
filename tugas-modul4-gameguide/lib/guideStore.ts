export const KATEGORI_GUIDE = [
  "Walkthrough",
  "Build",
  "Boss Guide",
  "Tips Pemula",
] as const;

export type KategoriGuide = (typeof KATEGORI_GUIDE)[number];

export const TINGKAT_KESULITAN = ["Pemula", "Menengah", "Pro"] as const;

export type TingkatKesulitan = (typeof TINGKAT_KESULITAN)[number];

export type GameGuide = {
  id: number;
  judul: string;
  game: string;
  kategori: KategoriGuide;
  kesulitan: TingkatKesulitan;
  estimasiMenit: number;
  ringkasan: string;
  terverifikasi: boolean;
};

const globalGuideStore = globalThis as typeof globalThis & {
  daftarGameGuide?: GameGuide[];
};

const dataAwal: GameGuide[] = [
  {
    id: 1,
    judul: "Build Bleed Early Game Terbaik di Limgrave",
    game: "Elden Ring",
    kategori: "Build",
    kesulitan: "Pemula",
    estimasiMenit: 12,
    ringkasan:
      "Ambil Bloodhound's Fang dari Forlorn Hound Evergaol lalu tingkatkan Vigor hingga 30 sebelum masuk Stormveil Castle.",
    terverifikasi: true,
  },
  {
    id: 2,
    judul: "Lineup Smoke & Retake Site A Ascent untuk Controller",
    game: "Valorant",
    kategori: "Tips Pemula",
    kesulitan: "Menengah",
    estimasiMenit: 8,
    ringkasan:
      "Gunakan one-way smoke di A Main dan koordinasikan flash dari Tree untuk memutus rotasi defender lebih cepat.",
    terverifikasi: true,
  },
  {
    id: 3,
    judul: "Strategi Mengalahkan Malenia Fase 1 & Waterfowl Dance",
    game: "Elden Ring",
    kategori: "Boss Guide",
    kesulitan: "Pro",
    estimasiMenit: 18,
    ringkasan:
      "Siapkan Freezing Pot untuk membatalkan animasi Waterfowl Dance dan jaga jarak menengah saat memasuki fase kedua.",
    terverifikasi: false,
  },
  {
    id: 4,
    judul: "Rute Farming Material & Eksplorasi 100% Greenpath",
    game: "Hollow Knight",
    kategori: "Walkthrough",
    kesulitan: "Pemula",
    estimasiMenit: 15,
    ringkasan:
      "Buka Stag Station terlebih dahulu, kalahkan Hornet untuk Mothwing Cloak, lalu kumpulkan dua Mask Shard tersembunyi.",
    terverifikasi: true,
  },
];

if (!globalGuideStore.daftarGameGuide) {
  globalGuideStore.daftarGameGuide = dataAwal.map((guide) => ({ ...guide }));
}

export function getSemuaGuide(): GameGuide[] {
  return globalGuideStore.daftarGameGuide!;
}

export function setSemuaGuide(daftarBaru: GameGuide[]): void {
  globalGuideStore.daftarGameGuide = daftarBaru;
}

export function isKategoriGuide(value: unknown): value is KategoriGuide {
  return (
    typeof value === "string" &&
    KATEGORI_GUIDE.some((kategori) => kategori === value)
  );
}

export function isTingkatKesulitan(value: unknown): value is TingkatKesulitan {
  return (
    typeof value === "string" &&
    TINGKAT_KESULITAN.some((level) => level === value)
  );
}

export function parseEstimasiMenit(value: unknown): number | undefined {
  const menit =
    typeof value === "number"
      ? value
      : typeof value === "string" && value.trim() !== ""
        ? Number(value)
        : Number.NaN;

  return Number.isInteger(menit) && menit > 0 ? menit : undefined;
}
