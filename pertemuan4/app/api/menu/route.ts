import { NextResponse } from "next/server";
import {
  getSemuaMenu,
  isKategoriMenu,
  parseHarga,
  type MenuKampus,
} from "@/lib/menuStore";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams;
  const cari = (searchParams.get("cari") ?? "").trim().toLocaleLowerCase();
  const kategori = (searchParams.get("kategori") ?? "").trim();

  const data = getSemuaMenu().filter((menu) => {
    const cocokNama = menu.nama.toLocaleLowerCase().includes(cari);
    const cocokKategori =
      !kategori ||
      kategori.toLocaleLowerCase() === "semua" ||
      menu.kategori.toLocaleLowerCase() === kategori.toLocaleLowerCase();
    return cocokNama && cocokKategori;
  });

  return NextResponse.json({ total: data.length, data });
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { pesan: "Format JSON tidak valid." },
      { status: 400 },
    );
  }

  if (!isRecord(body)) {
    return NextResponse.json(
      { pesan: "Body harus berupa objek JSON." },
      { status: 400 },
    );
  }

  const nama = typeof body.nama === "string" ? body.nama.trim() : "";
  const kategori = body.kategori === undefined ? "Kopi" : body.kategori;
  const harga = parseHarga(body.harga);

  if (!nama || !harga || !isKategoriMenu(kategori)) {
    return NextResponse.json(
      { pesan: "Nama menu, kategori yang valid, dan harga lebih dari 0 wajib diisi." },
      { status: 400 },
    );
  }

  const daftarMenu = getSemuaMenu();
  const id = daftarMenu.reduce((terbesar, menu) => Math.max(terbesar, menu.id), 0) + 1;
  const menuBaru: MenuKampus = {
    id,
    nama,
    kategori,
    harga,
    tersedia: true,
  };

  daftarMenu.push(menuBaru);

  return NextResponse.json(
    { pesan: "Menu berhasil ditambahkan.", data: menuBaru },
    { status: 201 },
  );
}
