import type { Metadata } from "next";
import Link from "next/link";
import { ClosingCta } from "@/components/ClosingCta";
import { FaqAccordion } from "@/components/FaqAccordion";
import { IconArrowRight } from "@/components/Icons";
import { SiteShell } from "@/components/SiteShell";

export const metadata: Metadata = {
  title: "Pertanyaan Umum (FAQ)",
  description:
    "Jawaban lengkap atas pertanyaan umum tentang LogicLab: kecocokan untuk pemula, bahasa pemrograman, sistem evaluasi deterministik, jadwal review otomatis, dan simulasi assessment.",
  alternates: {
    canonical: "/faq",
  },
  openGraph: {
    title: "Pertanyaan Umum (FAQ) — LogicLab",
    description:
      "Semua informasi faktual mengenai cara kerja latihan, penilaian test case, review otomatis, dan simulasi berbatas waktu di LogicLab.",
    url: "/faq",
  },
};

export default function FaqPage() {
  return (
    <SiteShell>
      <section className="mx-auto max-w-[1360px] px-6 pt-12 pb-16 lg:px-10 lg:pt-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          <header className="lg:sticky lg:top-24 lg:col-span-4">
            <p className="font-mono text-[12px] text-[var(--ll-text-secondary)]">
              Pertanyaan umum · 10 topik utama
            </p>
            <h1 className="mt-2.5 text-[clamp(30px,3.4vw,42px)] leading-[1.1] font-semibold tracking-[-0.025em] text-[var(--ll-text)]">
              Hal yang sering ditanyakan sebelum mulai.
            </h1>
            <p className="mt-3.5 text-[14.5px] leading-[1.6] text-[var(--ll-text-secondary)]">
              Seluruh jawaban di halaman ini mencerminkan perilaku sistem yang
              benar-benar berjalan di LogicLab saat ini, tanpa fitur imajiner.
            </p>

            <div className="mt-6 space-y-2 border-t border-[var(--ll-border)] pt-5 text-[13.5px]">
              <p className="font-medium text-[var(--ll-text)]">
                Tautan terkait
              </p>
              <ul className="space-y-1.5 text-[var(--ll-text-secondary)]">
                <li>
                  <Link
                    href="/challenges"
                    className="inline-flex items-center gap-1 hover:text-[var(--ll-text)]"
                  >
                    <span>Telusuri 40 soal terbit</span>
                    <IconArrowRight size={13} />
                  </Link>
                </li>
                <li>
                  <Link
                    href="/curriculum"
                    className="inline-flex items-center gap-1 hover:text-[var(--ll-text)]"
                  >
                    <span>Lihat kurikulum 90 hari</span>
                    <IconArrowRight size={13} />
                  </Link>
                </li>
                <li>
                  <Link
                    href="/interview"
                    className="inline-flex items-center gap-1 hover:text-[var(--ll-text)]"
                  >
                    <span>Rincian simulasi assessment</span>
                    <IconArrowRight size={13} />
                  </Link>
                </li>
                <li>
                  <Link
                    href="/guides"
                    className="inline-flex items-center gap-1 hover:text-[var(--ll-text)]"
                  >
                    <span>Panduan strategi interview</span>
                    <IconArrowRight size={13} />
                  </Link>
                </li>
              </ul>
            </div>
          </header>

          <div className="lg:col-span-8">
            <FaqAccordion showCategories />
          </div>
        </div>
      </section>

      <ClosingCta
        headline="Sudah jelas cara kerjanya? Mulai dari satu soal."
        description="Buat akun gratis untuk mengakses workspace latihan, menyimpan draft otomatis, dan membangun bukti progres mandiri."
        secondaryHref="/challenges"
        secondaryLabel="Jelajahi 40 soal"
      />
    </SiteShell>
  );
}
