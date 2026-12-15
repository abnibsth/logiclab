import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { SITE_URL } from "@/lib/config";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#f8f8f6",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "LogicLab — Belajar Berpikir Seperti Seorang Engineer",
    template: "%s — LogicLab",
  },
  description:
    "Ruang latihan algoritma, logika bisnis backend, debugging, dan simulasi technical interview dengan penilaian deterministik serta jadwal pengulangan otomatis.",
  keywords: [
    "LogicLab",
    "latihan coding",
    "persiapan technical interview",
    "algoritma JavaScript",
    "logika bisnis backend",
    "spaced repetition coding",
  ],
  authors: [{ name: "LogicLab" }],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "/",
    siteName: "LogicLab",
    title: "LogicLab — Belajar Berpikir Seperti Seorang Engineer",
    description:
      "Latih pemecahan masalah coding secara mandiri lewat 40 soal terkurasi, validasi test case deterministik, jadwal review otomatis, dan simulasi berbatas waktu.",
  },
  twitter: {
    card: "summary",
    title: "LogicLab — Think first. Code better.",
    description:
      "Ruang latihan pemrograman dan persiapan technical interview berbasis bukti untuk developer Indonesia.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[var(--ll-canvas)] font-sans text-[var(--ll-text)]">
        {children}
      </body>
    </html>
  );
}
