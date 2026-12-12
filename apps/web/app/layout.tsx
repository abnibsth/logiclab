import type { Metadata } from "next";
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
  title: "LogicLab — Think first. Code better.",
  description:
    "Ruang latihan pemrograman dan persiapan technical interview dengan penilaian deterministik, jadwal pengulangan, dan progres berbasis bukti.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[var(--ll-canvas)] text-[var(--ll-text)] font-sans">
        {children}
      </body>
    </html>
  );
}
