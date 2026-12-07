import { NextResponse } from "next/server";
import {
  getSemuaGuide,
  isKategoriGuide,
  isTingkatKesulitan,
  parseEstimasiMenit,
  setSemuaGuide,
} from "@/lib/guideStore";

type RouteContext = { params: Promise<{ id: string }> };

const ALLOWED_PATCH_KEYS = new Set([
  "judul",
  "game",
  "kategori",
  "kesulitan",
  "estimasiMenit",
  "ringkasan",
  "terverifikasi",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

async function getGuideId(context: RouteContext) {
  const { id } = await context.params;
  const guideId = Number(id);
  return Number.isSafeInteger(guideId) && guideId > 0 ? guideId : undefined;
}

function tidakDitemukan(id: number) {
  return NextResponse.json(
    { pesan: `Game guide dengan ID ${id} tidak ditemukan.` },
    { status: 404 },
  );
}

// GET /api/guides/:id
export async function GET(_request: Request, context: RouteContext) {
  const id = await getGuideId(context);
  if (id === undefined) {
    return NextResponse.json(
      { pesan: "ID game guide tidak valid." },
      { status: 400 },
    );
  }

  const guide = getSemuaGuide().find((item) => item.id === id);
  if (!guide) return tidakDitemukan(id);

  return NextResponse.json({ data: guide }, { status: 200 });
}

// PATCH /api/guides/:id
export async function PATCH(request: Request, context: RouteContext) {
  const id = await getGuideId(context);
  if (id === undefined) {
    return NextResponse.json(
      { pesan: "ID game guide tidak valid." },
      { status: 400 },
    );
  }

  const guide = getSemuaGuide().find((item) => item.id === id);
  if (!guide) return tidakDitemukan(id);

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
      { pesan: "Body request harus berupa objek JSON." },
      { status: 400 },
    );
  }

  const keys = Object.keys(body);
  if (keys.length === 0 || keys.some((key) => !ALLOWED_PATCH_KEYS.has(key))) {
    return NextResponse.json(
      {
        pesan:
          "Kirim minimal satu field yang valid (judul, game, kategori, kesulitan, estimasiMenit, ringkasan, atau terverifikasi).",
      },
      { status: 400 },
    );
  }

  if ("judul" in body) {
    if (typeof body.judul !== "string" || !body.judul.trim()) {
      return NextResponse.json(
        { pesan: "Judul guide tidak boleh kosong." },
        { status: 400 },
      );
    }
  }

  if ("game" in body) {
    if (typeof body.game !== "string" || !body.game.trim()) {
      return NextResponse.json(
        { pesan: "Nama game tidak boleh kosong." },
        { status: 400 },
      );
    }
  }

  if ("ringkasan" in body) {
    if (typeof body.ringkasan !== "string" || !body.ringkasan.trim()) {
      return NextResponse.json(
        { pesan: "Ringkasan strategi tidak boleh kosong." },
        { status: 400 },
      );
    }
  }

  if ("kategori" in body && !isKategoriGuide(body.kategori)) {
    return NextResponse.json(
      { pesan: "Kategori guide tidak valid." },
      { status: 400 },
    );
  }

  if ("kesulitan" in body && !isTingkatKesulitan(body.kesulitan)) {
    return NextResponse.json(
      { pesan: "Tingkat kesulitan tidak valid." },
      { status: 400 },
    );
  }

  let estimasiBaru: number | undefined;
  if ("estimasiMenit" in body) {
    estimasiBaru = parseEstimasiMenit(body.estimasiMenit);
    if (estimasiBaru === undefined) {
      return NextResponse.json(
        { pesan: "Estimasi menit harus berupa bilangan bulat lebih dari 0." },
        { status: 400 },
      );
    }
  }

  if ("terverifikasi" in body && typeof body.terverifikasi !== "boolean") {
    return NextResponse.json(
      { pesan: "Nilai terverifikasi harus berupa boolean." },
      { status: 400 },
    );
  }

  if (typeof body.judul === "string") guide.judul = body.judul.trim();
  if (typeof body.game === "string") guide.game = body.game.trim();
  if (typeof body.ringkasan === "string") guide.ringkasan = body.ringkasan.trim();
  if (isKategoriGuide(body.kategori)) guide.kategori = body.kategori;
  if (isTingkatKesulitan(body.kesulitan)) guide.kesulitan = body.kesulitan;
  if (estimasiBaru !== undefined) guide.estimasiMenit = estimasiBaru;
  if (typeof body.terverifikasi === "boolean") {
    guide.terverifikasi = body.terverifikasi;
  }

  return NextResponse.json(
    { pesan: "Data game guide berhasil diperbarui.", data: guide },
    { status: 200 },
  );
}

// DELETE /api/guides/:id
export async function DELETE(_request: Request, context: RouteContext) {
  const id = await getGuideId(context);
  if (id === undefined) {
    return NextResponse.json(
      { pesan: "ID game guide tidak valid." },
      { status: 400 },
    );
  }

  const daftarGuide = getSemuaGuide();
  if (!daftarGuide.some((item) => item.id === id)) {
    return tidakDitemukan(id);
  }

  setSemuaGuide(daftarGuide.filter((item) => item.id !== id));

  return NextResponse.json(
    { pesan: `Game guide dengan ID ${id} berhasil dihapus.` },
    { status: 200 },
  );
}
