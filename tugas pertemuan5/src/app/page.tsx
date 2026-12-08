import Link from "next/link";
import { createTask, deleteTask, getTasks, updateTask } from "./actions";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  const keyword = params.q || "";
  const tasks = await getTasks(keyword);

  return (
    <main className="max-w-xl mx-auto p-6 space-y-6">
      <h1 className="text-xl font-bold">
        Daftar Tugas Mahasiswa (Next.js + Prisma + Supabase)
      </h1>

      {/* FORMULIR CREATE (TAMBAH TUGAS BARU) */}
      <form action={createTask} className="space-y-3 border p-4 rounded">
        <h2 className="font-semibold text-sm">Tambah Tugas Baru</h2>
        <input
          name="title"
          placeholder="Judul tugas..."
          required
          className="w-full border p-2 rounded text-sm"
        />
        <input
          name="course"
          placeholder="Mata kuliah (misal: Praktikum Web)..."
          required
          className="w-full border p-2 rounded text-sm"
        />
        <button
          type="submit"
          className="bg-black text-white px-4 py-2 rounded text-sm"
        >
          Simpan Tugas
        </button>
      </form>

      {/* FORMULIR PENCARIAN (READ DENGAN CONTAINS) */}
      <form method="GET" className="flex gap-2">
        <input
          type="text"
          name="q"
          defaultValue={keyword}
          placeholder="Cari judul tugas..."
          className="flex-1 border p-2 rounded text-sm"
        />
        <button
          type="submit"
          className="bg-black text-white px-4 py-2 rounded text-sm"
        >
          Cari
        </button>
        {keyword && (
          <Link href="/" className="border px-3 py-2 rounded text-sm">
            Reset
          </Link>
        )}
      </form>

      {/* DAFTAR READ, UPDATE, & DELETE */}
      <section className="space-y-3">
        <h2 className="font-semibold text-sm">
          Daftar Tugas Tersimpan ({tasks.length})
          {keyword ? ` — hasil pencarian "${keyword}"` : ""}
        </h2>

        {tasks.length === 0 ? (
          <p className="text-sm text-gray-500">
            {keyword
              ? "Tugas dengan kata kunci tersebut tidak ditemukan."
              : "Belum ada tugas di database."}
          </p>
        ) : (
          tasks.map((task) => (
            <div key={task.id} className="border p-4 rounded space-y-2">
              <div className="flex items-center justify-between text-xs text-gray-600">
                <span className="inline-block bg-gray-100 border px-2 py-0.5 rounded">
                  {task.isCompleted ? "Selesai" : "Belum Selesai"}
                </span>
                <span>{task.createdAt.toLocaleDateString("id-ID")}</span>
              </div>

              {/* FORMULIR UPDATE (UBAH TUGAS) */}
              <form action={updateTask} className="space-y-2">
                <input type="hidden" name="id" value={task.id} />
                <input
                  name="title"
                  defaultValue={task.title}
                  required
                  className="w-full font-semibold border-b pb-1 text-sm"
                />
                <input
                  name="course"
                  defaultValue={task.course}
                  required
                  className="w-full text-sm border p-2 rounded"
                />
                <label className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    name="isCompleted"
                    defaultChecked={task.isCompleted}
                  />
                  Tandai sudah selesai
                </label>
                <button
                  type="submit"
                  className="bg-blue-600 text-white px-3 py-1 rounded text-xs"
                >
                  Simpan Perubahan
                </button>
              </form>

              {/* FORMULIR DELETE (HAPUS TUGAS) */}
              <form action={deleteTask}>
                <input type="hidden" name="id" value={task.id} />
                <button
                  type="submit"
                  className="text-red-600 text-xs underline"
                >
                  Hapus Tugas
                </button>
              </form>
            </div>
          ))
        )}
      </section>
    </main>
  );
}
