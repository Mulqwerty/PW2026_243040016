import { NextResponse } from "next/server";
import {
  getSemuaGuide,
  isKategoriGuide,
  isTingkatKesulitan,
  parseEstimasiMenit,
  type GameGuide,
} from "@/lib/guideStore";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

// GET /api/guides, /api/guides?cari=elden, /api/guides?kategori=Build, /api/guides?kesulitan=Pemula
export async function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams;
  const cari = (searchParams.get("cari") ?? "").trim().toLowerCase();
  const kategori = (searchParams.get("kategori") ?? "").trim();
  const kesulitan = (searchParams.get("kesulitan") ?? "").trim();

  const data = getSemuaGuide().filter((guide) => {
    const cocokCari =
      !cari ||
      guide.judul.toLowerCase().includes(cari) ||
      guide.game.toLowerCase().includes(cari) ||
      guide.ringkasan.toLowerCase().includes(cari);

    const cocokKategori =
      !kategori ||
      kategori.toLowerCase() === "semua" ||
      guide.kategori.toLowerCase() === kategori.toLowerCase();

    const cocokKesulitan =
      !kesulitan ||
      kesulitan.toLowerCase() === "semua" ||
      guide.kesulitan.toLowerCase() === kesulitan.toLowerCase();

    return cocokCari && cocokKategori && cocokKesulitan;
  });

  return NextResponse.json({ total: data.length, data }, { status: 200 });
}

// POST /api/guides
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
      { pesan: "Body request harus berupa objek JSON." },
      { status: 400 },
    );
  }

  const judul = typeof body.judul === "string" ? body.judul.trim() : "";
  const game = typeof body.game === "string" ? body.game.trim() : "";
  const kategori = body.kategori === undefined ? "Tips Pemula" : body.kategori;
  const kesulitan = body.kesulitan === undefined ? "Pemula" : body.kesulitan;
  const estimasiMenit = parseEstimasiMenit(body.estimasiMenit);
  const ringkasan =
    typeof body.ringkasan === "string" ? body.ringkasan.trim() : "";

  if (
    !judul ||
    !game ||
    !ringkasan ||
    !estimasiMenit ||
    !isKategoriGuide(kategori) ||
    !isTingkatKesulitan(kesulitan)
  ) {
    return NextResponse.json(
      {
        pesan:
          "Judul, nama game, ringkasan, kategori/kesulitan yang valid, serta estimasi menit (bilangan bulat > 0) wajib diisi.",
      },
      { status: 400 },
    );
  }

  const daftarGuide = getSemuaGuide();
  const idBaru =
    daftarGuide.reduce((maks, item) => Math.max(maks, item.id), 0) + 1;

  const guideBaru: GameGuide = {
    id: idBaru,
    judul,
    game,
    kategori,
    kesulitan,
    estimasiMenit,
    ringkasan,
    terverifikasi: true,
  };

  daftarGuide.push(guideBaru);

  return NextResponse.json(
    { pesan: "Game guide berhasil ditambahkan.", data: guideBaru },
    { status: 201 },
  );
}
