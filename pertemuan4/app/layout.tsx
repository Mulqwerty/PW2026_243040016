import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Kopi Nusantara | Manajemen Menu",
  description: "Kelola menu Kopi Nusantara melalui Route Handler Next.js.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#FAF8F5] text-stone-900">
        <nav className="border-b border-stone-200 bg-white">
          <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
            <Link
              href="/"
              className="text-xl font-black tracking-tight text-stone-900"
            >
              Kopi <span className="text-amber-700">Nusantara</span>
            </Link>
            <div className="flex flex-wrap items-center gap-5 text-sm font-semibold text-stone-700">
              <Link href="/" className="transition hover:text-amber-800">
                Katalog Menu
              </Link>
              <Link href="/inspirasi" className="transition hover:text-amber-800">
                Inspirasi Resep (API Publik)
              </Link>
              <Link
                href="/api/menu"
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-stone-300 px-3.5 py-1.5 text-stone-700 transition hover:border-amber-700 hover:text-amber-800"
              >
                JSON API
              </Link>
            </div>
          </div>
        </nav>
        {children}
      </body>
    </html>
  );
}
