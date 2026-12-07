import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "QuestLog | Game Guide & Walkthrough Hub",
  description:
    "Aplikasi Game Guide mandiri dengan Data Fetching API Publik dan Route Handlers CRUD Next.js 16.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-slate-950 text-slate-100">
        <nav className="sticky top-0 z-20 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur">
          <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
            <Link
              href="/"
              className="flex items-center gap-2.5 text-xl font-black tracking-tight text-white"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-sm font-extrabold text-emerald-400 ring-1 ring-emerald-500/30">
                QL
              </span>
              <span>
                Quest<span className="text-emerald-400">Log</span>
              </span>
            </Link>

            <div className="flex flex-wrap items-center gap-5 text-sm font-semibold text-slate-300">
              <Link href="/" className="transition hover:text-emerald-400">
                Panduan Game
              </Link>
              <Link href="/games" className="transition hover:text-emerald-400">
                Katalog Game (API Publik)
              </Link>
              <Link
                href="/api/guides"
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-slate-700 bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-emerald-400 hover:text-emerald-300"
              >
                JSON API
              </Link>
            </div>
          </div>
        </nav>

        {children}

        <footer className="mt-auto border-t border-slate-800/80 bg-slate-950/80">
          <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 px-5 py-5 text-xs text-slate-400 sm:px-8">
            <p>
              QuestLog — Tugas Terstruktur Modul 4 (Data Fetching &amp; Route
              Handlers Next.js 16)
            </p>
            <p>
              API Publik:{" "}
              <span className="font-mono text-slate-300">
                FreeToGame API (GitHub public-apis)
              </span>
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
