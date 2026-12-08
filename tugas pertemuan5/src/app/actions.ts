"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

// 1. READ & SEARCH: Mengambil seluruh tugas (bisa difilter dengan kata kunci menggunakan contains)
export async function getTasks(keyword?: string) {
  const search = (keyword || "").trim();

  return await prisma.task.findMany({
    where: search
      ? {
          title: {
            contains: search,
            mode: "insensitive",
          },
        }
      : undefined,
    orderBy: { createdAt: "desc" },
  });
}

// 2. CREATE: Menyimpan tugas baru ke tabel Task
export async function createTask(formData: FormData) {
  const title = String(formData.get("title") || "").trim();
  const course = String(formData.get("course") || "").trim();

  if (!title || !course) return;

  await prisma.task.create({
    data: { title, course },
  });

  revalidatePath("/");
}

// 3. UPDATE: Memperbarui judul, mata kuliah, dan status selesai tugas berdasarkan ID
export async function updateTask(formData: FormData) {
  const id = Number(formData.get("id"));
  const title = String(formData.get("title") || "").trim();
  const course = String(formData.get("course") || "").trim();
  const isCompleted = formData.get("isCompleted") === "on";

  if (!id || !title || !course) return;

  await prisma.task.update({
    where: { id },
    data: { title, course, isCompleted },
  });

  revalidatePath("/");
}

// 4. DELETE: Menghapus tugas berdasarkan ID
export async function deleteTask(formData: FormData) {
  const id = Number(formData.get("id"));

  if (!id) return;

  await prisma.task.delete({
    where: { id },
  });

  revalidatePath("/");
}
