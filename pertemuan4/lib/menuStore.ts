export const KATEGORI_MENU = ["Kopi", "Non-Kopi", "Camilan"] as const;

export type KategoriMenu = (typeof KATEGORI_MENU)[number];

export type MenuKampus = {
  id: number;
  nama: string;
  kategori: KategoriMenu;
  harga: number;
  tersedia: boolean;
};

const globalMenuStore = globalThis as typeof globalThis & {
  daftarMenuKampus?: MenuKampus[];
};

if (!globalMenuStore.daftarMenuKampus) {
  globalMenuStore.daftarMenuKampus = [
    {
      id: 1,
      nama: "Es Kopi Susu Latte",
      kategori: "Kopi",
      harga: 22000,
      tersedia: true,
    },
    {
      id: 2,
      nama: "Americano Dingin",
      kategori: "Kopi",
      harga: 18000,
      tersedia: true,
    },
    {
      id: 3,
      nama: "Croissant Mentega",
      kategori: "Camilan",
      harga: 20000,
      tersedia: false,
    },
  ];
}

export function getSemuaMenu() {
  return globalMenuStore.daftarMenuKampus!;
}

export function setSemuaMenu(menu: MenuKampus[]) {
  globalMenuStore.daftarMenuKampus = menu;
}

export function isKategoriMenu(value: unknown): value is KategoriMenu {
  return (
    typeof value === "string" &&
    KATEGORI_MENU.some((kategori) => kategori === value)
  );
}

export function parseHarga(value: unknown): number | undefined {
  const harga =
    typeof value === "number"
      ? value
      : typeof value === "string" && value.trim() !== ""
        ? Number(value)
        : Number.NaN;

  return Number.isFinite(harga) && harga > 0 ? harga : undefined;
}
