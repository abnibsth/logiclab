import type { Metadata } from "next";
import Link from "next/link";
import { ClosingCta } from "@/components/ClosingCta";
import { HeroWorkspacePreview } from "@/components/HeroWorkspacePreview";
import { IconArrowRight, IconLock, IconTimer } from "@/components/Icons";
import { QuickChallenge } from "@/components/QuickChallenge";
import { SiteShell } from "@/components/SiteShell";
import {
  CURRICULUM_STAGES,
  LEARNING_CATEGORIES,
  PRODUCT_FACTS,
  appPath,
} from "@/lib/config";

export const metadata: Metadata = {
  title: {
    absolute: "LogicLab — Belajar Berpikir Seperti Seorang Engineer",
  },
  description:
    "Platform latihan coding mandiri dan persiapan technical interview: 40 soal algoritma, logika bisnis backend, debugging, review otomatis, dan simulasi berbatas waktu.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "LogicLab — Belajar Berpikir Seperti Seorang Engineer",
    description:
      "Latih pemecahan masalah coding secara mandiri lewat 40 soal terkurasi, test case deterministik, jadwal review otomatis, dan simulasi 30 menit.",
    url: "/",
  },
};

export default function HomePage() {
  return (
    <SiteShell>
      {/* 1. Split Hero & Real Workspace Preview */}
      <section className="mx-auto max-w-[1360px] px-6 pt-10 pb-12 lg:px-10 lg:pt-14 lg:pb-14">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          <div className="lg:col-span-5">
            <p className="inline-flex items-center gap-2 text-[13px] font-medium text-[var(--ll-text-secondary)]">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[var(--ll-primary)]"
              />
              <span>Latihan coding &amp; persiapan technical interview</span>
            </p>

            <h1 className="mt-4 text-[clamp(36px,4.2vw,56px)] leading-[1.06] font-semibold tracking-[-0.03em] text-[var(--ll-text)]">
              Belajar berpikir seperti seorang engineer.
            </h1>

            <p className="mt-4 max-w-[46ch] text-[15.5px] leading-[1.6] text-[var(--ll-text-secondary)]">
              Berhenti sekadar menyalin solusi tutorial atau AI. Latih
              algoritma, aturan bisnis backend, dan debugging dengan validasi
              test case deterministik serta jadwal review otomatis.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href={appPath("/register")}
                className="inline-flex h-11 items-center gap-2 rounded-[6px] bg-[var(--ll-primary)] px-5 text-[14px] font-medium text-[var(--ll-primary-fg)] transition-colors duration-150 hover:bg-black"
              >
                <span>Mulai latihan</span>
                <IconArrowRight size={15} />
              </a>
              <Link
                href="/challenges"
                className="inline-flex h-11 items-center rounded-[6px] border border-[var(--ll-border)] bg-[var(--ll-surface)] px-5 text-[14px] font-medium text-[var(--ll-text)] transition-colors duration-150 hover:border-[var(--ll-outline)] hover:bg-[var(--ll-muted)]"
              >
                Jelajahi 40 soal
              </Link>
            </div>

            <p className="mt-4 text-[12.5px] text-[var(--ll-text-secondary)]">
              Gratis digunakan · JavaScript ·{" "}
              <a
                href="#quick-challenge"
                className="font-medium text-[var(--ll-text)] underline underline-offset-4 hover:text-[var(--ll-text-secondary)]"
              >
                Coba latihan cepat di bawah
              </a>
            </p>
          </div>

          <div className="lg:col-span-7">
            <HeroWorkspacePreview />
          </div>
        </div>
      </section>

      {/* 2. Verified Product Facts */}
      <section
        aria-label="Fakta produk terverifikasi"
        className="mx-auto max-w-[1360px] px-6 lg:px-10"
      >
        <dl className="grid grid-cols-2 gap-x-6 gap-y-5 border-y border-[var(--ll-border)] py-6 lg:grid-cols-4">
          {PRODUCT_FACTS.map((fact) => (
            <div key={fact.value} className="space-y-1">
              <dt className="font-mono text-[20px] leading-none font-semibold tracking-tight text-[var(--ll-text)] sm:text-[22px]">
                {fact.value}
              </dt>
              <dd className="pt-1 text-[13px] font-medium text-[var(--ll-text)]">
                {fact.label}
              </dd>
              <dd className="text-[12px] leading-[1.5] text-[var(--ll-text-secondary)]">
                {fact.detail}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* 3. Main Learning Categories & Benefits */}
      <section className="mx-auto max-w-[1360px] px-6 py-16 lg:px-10 lg:py-20">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:sticky lg:top-24 lg:col-span-4">
            <p className="text-[12.5px] font-medium text-[var(--ll-text-secondary)]">
              Fokus latihan LogicLab
            </p>
            <h2 className="mt-2 text-[28px] leading-[1.15] font-semibold tracking-[-0.02em] text-[var(--ll-text)] sm:text-[34px]">
              Dibangun untuk menutup celah dari tutorial ke interview teknis.
            </h2>
            <p className="mt-3 text-[14.5px] leading-[1.6] text-[var(--ll-text-secondary)]">
              Setiap sesi berakhir dengan satu langkah berikutnya yang jelas dan
              bukti penyelesaian nyata—bukan angka kesiapan fiktif.
            </p>
            <Link
              href="/about"
              className="mt-5 inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[var(--ll-text)] underline underline-offset-4 hover:text-[var(--ll-text-secondary)]"
            >
              <span>Baca filosofi belajar kami</span>
              <IconArrowRight size={14} />
            </Link>
          </div>

          <ol className="divide-y divide-[var(--ll-border)] border-y border-[var(--ll-border)] lg:col-span-8">
            {LEARNING_CATEGORIES.map((item) => (
              <li
                key={item.number}
                className="grid grid-cols-1 gap-3 py-6 sm:grid-cols-12"
              >
                <span className="font-mono text-[12.5px] text-[var(--ll-text-secondary)] sm:col-span-1">
                  {item.number}
                </span>
                <div className="sm:col-span-11">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-[17px] font-semibold tracking-tight text-[var(--ll-text)]">
                      {item.title}
                    </h3>
                    <Link
                      href={item.href}
                      className="inline-flex items-center gap-1 text-[13px] font-medium text-[var(--ll-text)] underline underline-offset-4 hover:text-[var(--ll-text-secondary)]"
                    >
                      <span>{item.linkLabel}</span>
                      <IconArrowRight size={13} />
                    </Link>
                  </div>
                  <p className="mt-1.5 text-[13.5px] text-[var(--ll-text-secondary)]">
                    {item.problem}
                  </p>
                  <p className="mt-2 border-l-2 border-[var(--ll-primary)] pl-3 text-[13.5px] leading-[1.55] text-[var(--ll-text)]">
                    {item.outcome}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 4. Interactive Quick Challenge (Deterministic Code Tracing & Reasoning) */}
      <section
        id="quick-challenge"
        className="scroll-mt-16 border-t border-[var(--ll-border)] bg-[var(--ll-surface)]"
      >
        <div className="mx-auto max-w-[1360px] px-6 py-16 lg:px-10 lg:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-[12.5px] font-medium text-[var(--ll-text-secondary)]">
                Quick Challenge · Coba langsung tanpa daftar
              </p>
              <h2 className="mt-2 text-[28px] leading-[1.15] font-semibold tracking-[-0.02em] text-[var(--ll-text)] sm:text-[34px]">
                Uji ketelitian membaca kode dan kasus batas dalam 2 menit.
              </h2>
            </div>
            <Link
              href="/challenges"
              className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[var(--ll-text)] underline underline-offset-4 hover:text-[var(--ll-text-secondary)]"
            >
              <span>Buka direktori 40 soal</span>
              <IconArrowRight size={14} />
            </Link>
          </div>

          <QuickChallenge />
        </div>
      </section>

      {/* 5. Curriculum & Interview Preparation Previews */}
      <section className="border-t border-[var(--ll-border)]">
        <div className="mx-auto max-w-[1360px] px-6 py-16 lg:px-10 lg:py-20">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left: Curriculum Roadmap Preview */}
            <div className="flex flex-col justify-between rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)] p-6 lg:col-span-7 lg:p-8">
              <div>
                <p className="text-[12.5px] font-medium text-[var(--ll-text-secondary)]">
                  Jalur kurikulum 90 hari
                </p>
                <h2 className="mt-2 text-[24px] leading-[1.2] font-semibold tracking-[-0.02em] text-[var(--ll-text)] sm:text-[28px]">
                  Lima tahap berurutan dari fondasi hingga simulasi.
                </h2>
                <p className="mt-2.5 text-[14px] leading-[1.6] text-[var(--ll-text-secondary)]">
                  Prasyarat topik membantu menjaga urutan belajar, tanpa
                  mengunci paksa jika kamu ingin melompat ke bab tertentu.
                </p>

                <ol className="mt-6 divide-y divide-[var(--ll-border)] border-y border-[var(--ll-border)]">
                  {CURRICULUM_STAGES.map((stage) => (
                    <li
                      key={stage.number}
                      className="flex items-baseline justify-between gap-4 py-3 text-[13.5px]"
                    >
                      <div className="flex min-w-0 items-baseline gap-3">
                        <span className="font-mono text-[12px] text-[var(--ll-text-secondary)]">
                          {stage.number}
                        </span>
                        <span className="truncate font-medium text-[var(--ll-text)]">
                          {stage.title}
                        </span>
                      </div>
                      <span className="shrink-0 font-mono text-[12px] text-[var(--ll-text-secondary)]">
                        {stage.days} · {stage.challengeCountLabel}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-1">
                <Link
                  href="/curriculum"
                  className="inline-flex h-10 items-center gap-2 rounded-[6px] border border-[var(--ll-border)] bg-[var(--ll-canvas)] px-4 text-[13.5px] font-medium text-[var(--ll-text)] transition-colors duration-150 hover:border-[var(--ll-outline)] hover:bg-[var(--ll-muted)]"
                >
                  <span>Lihat kurikulum lengkap</span>
                  <IconArrowRight size={14} />
                </Link>
                <span className="text-[12px] text-[var(--ll-text-secondary)]">
                  Review otomatis 1 · 3 · 7 · 14 · 30 hari
                </span>
              </div>
            </div>

            {/* Right: Interview Preparation & Foundation Pack Preview */}
            <div className="flex flex-col justify-between rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-muted)]/60 p-6 lg:col-span-5 lg:p-8">
              <div>
                <p className="text-[12.5px] font-medium text-[var(--ll-text-secondary)]">
                  Persiapan interview teknis
                </p>
                <h2 className="mt-2 text-[24px] leading-[1.2] font-semibold tracking-[-0.02em] text-[var(--ll-text)] sm:text-[28px]">
                  Simulasi waktu nyata tanpa hint.
                </h2>
                <p className="mt-2.5 text-[14px] leading-[1.6] text-[var(--ll-text-secondary)]">
                  Latih ritme pengerjaan tes teknis melalui paket simulasi
                  internal LogicLab yang dikendalikan timer server.
                </p>

                <div className="mt-6 rounded-[8px] border border-[var(--ll-border)] bg-[var(--ll-surface)] p-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-[14.5px] font-semibold text-[var(--ll-text)]">
                      Foundation Coding Assessment
                    </p>
                    <span className="font-mono text-[11.5px] text-[var(--ll-success)]">
                      Aktif
                    </span>
                  </div>
                  <p className="mt-1 text-[12.5px] text-[var(--ll-text-secondary)]">
                    30 menit · 4 soal (3 fungsi + 1 debugging) · JavaScript
                  </p>
                  <ul className="mt-3 space-y-2 border-t border-[var(--ll-border)] pt-3 text-[12.5px] text-[var(--ll-text-secondary)]">
                    <li className="flex items-center gap-2">
                      <IconTimer
                        size={14}
                        className="shrink-0 text-[var(--ll-text)]"
                      />
                      <span>Batas waktu server, kumpul otomatis saat habis</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <IconLock
                        size={14}
                        className="shrink-0 text-[var(--ll-text)]"
                      />
                      <span>Hint &amp; editorial terkunci selama sesi</span>
                    </li>
                  </ul>
                </div>

                <p className="mt-4 text-[12.5px] leading-[1.55] text-[var(--ll-text-secondary)]">
                  Paket lanjutan seperti SQL Assessment, Junior Backend, dan
                  Mock Live Coding dijadwalkan bertahap setelah lingkungan
                  eksekusinya tervalidasi.
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  href="/interview"
                  className="inline-flex h-10 items-center gap-2 rounded-[6px] bg-[var(--ll-primary)] px-4 text-[13.5px] font-medium text-[var(--ll-primary-fg)] transition-colors duration-150 hover:bg-black"
                >
                  <span>Pelajari persiapan interview</span>
                  <IconArrowRight size={14} />
                </Link>
                <Link
                  href="/guides"
                  className="text-[13px] font-medium text-[var(--ll-text)] underline underline-offset-4 hover:text-[var(--ll-text-secondary)]"
                >
                  Panduan interview
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Dark Editorial Closing CTA (Footer rendered by SiteShell) */}
      <ClosingCta />
    </SiteShell>
  );
}
