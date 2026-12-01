import { NextResponse } from "next/server";
import { getSemuaMenu, parseHarga, setSemuaMenu } from "@/lib/menuStore";

type RouteContext = { params: Promise<{ id: string }> };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

async function getMenuId(context: RouteContext) {
  const { id } = await context.params;
  const menuId = Number(id);

  return Number.isSafeInteger(menuId) && menuId > 0 ? menuId : undefined;
}

function notFound(id: string) {
  return NextResponse.json(
    { pesan: `Menu dengan ID ${id} tidak ditemukan.` },
    { status: 404 },
  );
}

export async function GET(_request: Request, context: RouteContext) {
  const id = await getMenuId(context);
  if (id === undefined) {
    return NextResponse.json({ pesan: "ID menu tidak valid." }, { status: 400 });
  }

  const menu = getSemuaMenu().find((item) => item.id === id);
  return menu
    ? NextResponse.json({ data: menu })
    : notFound(String(id));
}

export async function PATCH(request: Request, context: RouteContext) {
  const id = await getMenuId(context);
  if (id === undefined) {
    return NextResponse.json({ pesan: "ID menu tidak valid." }, { status: 400 });
  }

  const menu = getSemuaMenu().find((item) => item.id === id);
  if (!menu) return notFound(String(id));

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

  const keys = Object.keys(body);
  if (
    keys.length === 0 ||
    keys.some((key) => key !== "tersedia" && key !== "harga")
  ) {
    return NextResponse.json(
      { pesan: "Isi tersedia dan/atau harga yang ingin diperbarui." },
      { status: 400 },
    );
  }

  let tersedia: boolean | undefined;
  let harga: number | undefined;

  if ("tersedia" in body) {
    if (typeof body.tersedia !== "boolean") {
      return NextResponse.json(
        { pesan: "Nilai tersedia harus berupa boolean." },
        { status: 400 },
      );
    }
    tersedia = body.tersedia;
  }

  if ("harga" in body) {
    harga = parseHarga(body.harga);
    if (harga === undefined) {
      return NextResponse.json(
        { pesan: "Harga harus lebih dari 0." },
        { status: 400 },
      );
    }
  }

  if (tersedia !== undefined) menu.tersedia = tersedia;
  if (harga !== undefined) menu.harga = harga;

  return NextResponse.json({
    pesan: "Data menu berhasil diperbarui.",
    data: menu,
  });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const id = await getMenuId(context);
  if (id === undefined) {
    return NextResponse.json({ pesan: "ID menu tidak valid." }, { status: 400 });
  }

  const daftarMenu = getSemuaMenu();
  if (!daftarMenu.some((menu) => menu.id === id)) {
    return notFound(String(id));
  }

  setSemuaMenu(daftarMenu.filter((menu) => menu.id !== id));
  return NextResponse.json({ pesan: `Menu dengan ID ${id} berhasil dihapus.` });
}
