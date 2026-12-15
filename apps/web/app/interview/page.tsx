import type { Metadata } from "next";
import Link from "next/link";
import { AssessmentShowcase } from "@/components/AssessmentShowcase";
import { ClosingCta } from "@/components/ClosingCta";
import { IconArrowRight } from "@/components/Icons";
import { SiteShell } from "@/components/SiteShell";
import {
  ASSESSMENT_PACKS,
  INTERVIEW_PRACTICE_CATEGORIES,
  RECRUITMENT_STAGES,
  appPath,
  type AvailabilityStatus,
} from "@/lib/config";

export const metadata: Metadata = {
  title: "Persiapan Technical Interview & Simulasi",
  description:
    "Pahami tahapan rekrutmen junior software engineer & backend developer, kategori latihan yang aktif maupun direncanakan, serta simulasi Foundation Coding Assessment 30 menit.",
  alternates: {
    canonical: "/interview",
  },
  openGraph: {
    title: "Persiapan Technical Interview & Simulasi — LogicLab",
    description:
      "Simulasi assessment berbatas waktu server tanpa hint, disertai pemetaan jujur kategori latihan yang sudah aktif dan yang masuk tahap berikutnya.",
    url: "/interview",
  },
};

function statusTone(status: AvailabilityStatus): string {
  if (status === "available") {
    return "text-[var(--ll-success)] font-medium";
  }
  if (status === "partial") {
    return "text-[var(--ll-warning)] font-medium";
  }
  return "text-[var(--ll-text-secondary)]";
}

export default function InterviewPage() {
  return (
    <SiteShell>
      {/* Header */}
      <section className="mx-auto max-w-[1360px] px-6 pt-12 pb-12 lg:px-10 lg:pt-16">
        <div className="grid grid-cols-1 gap-8 border-b border-[var(--ll-border)] pb-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="font-mono text-[12px] text-[var(--ll-text-secondary)]">
              Persiapan rekrutmen · Junior Software Engineer &amp; Backend
            </p>
            <h1 className="mt-2.5 text-[clamp(30px,3.6vw,44px)] leading-[1.1] font-semibold tracking-[-0.025em] text-[var(--ll-text)]">
              Latihan terarah untuk menghadapi tahapan interview teknis nyata.
            </h1>
            <p className="mt-3.5 max-w-[60ch] text-[15px] leading-[1.6] text-[var(--ll-text-secondary)]">
              Seluruh paket di LogicLab adalah format latihan internal yang
              dirancang mengikuti pola umum rekrutmen—bukan soal bocoran
              perusahaan dan bukan jaminan kelulusan. Kami membedakan secara
              transparan fitur yang sudah aktif dari modul yang sedang dibangun.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
            <a
              href={appPath("/app/assessments")}
              className="inline-flex h-10 items-center gap-2 rounded-[6px] bg-[var(--ll-primary)] px-4 text-[13.5px] font-medium text-[var(--ll-primary-fg)] transition-colors duration-150 hover:bg-black"
            >
              <span>Buka halaman simulasi</span>
              <IconArrowRight size={14} />
            </a>
            <Link
              href="/guides"
              className="inline-flex h-10 items-center rounded-[6px] border border-[var(--ll-border)] bg-[var(--ll-surface)] px-4 text-[13.5px] font-medium text-[var(--ll-text)] hover:border-[var(--ll-outline)]"
            >
              Baca panduan interview
            </Link>
          </div>
        </div>

        {/* Recruitment Process Overview */}
        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-4">
            <p className="text-[12.5px] font-medium text-[var(--ll-text-secondary)]">
              Alur rekrutmen teknis
            </p>
            <h2 className="mt-2 text-[24px] leading-[1.2] font-semibold tracking-[-0.02em] text-[var(--ll-text)]">
              Empat tahap yang umum ditemui kandidat junior.
            </h2>
            <p className="mt-2.5 text-[14px] leading-[1.6] text-[var(--ll-text-secondary)]">
              Setiap perusahaan memiliki variasi urutan tersendiri, tetapi empat
              kompetensi ini paling sering menjadi penentu.
            </p>
          </div>

          <ol className="divide-y divide-[var(--ll-border)] border-y border-[var(--ll-border)] lg:col-span-8">
            {RECRUITMENT_STAGES.map((stage) => (
              <li
                key={stage.step}
                className="grid grid-cols-1 gap-3 py-5 sm:grid-cols-12"
              >
                <span className="font-mono text-[12.5px] text-[var(--ll-text-secondary)] sm:col-span-1">
                  {stage.step}
                </span>
                <div className="sm:col-span-11">
                  <h3 className="text-[16px] font-semibold text-[var(--ll-text)]">
                    {stage.name}
                  </h3>
                  <p className="mt-1.5 text-[13.5px] leading-[1.55] text-[var(--ll-text-secondary)]">
                    <strong className="font-medium text-[var(--ll-text)]">
                      Yang diuji:
                    </strong>{" "}
                    {stage.whatIsTested}
                  </p>
                  <p className="mt-1 text-[13.5px] leading-[1.55] text-[var(--ll-text-secondary)]">
                    <strong className="font-medium text-[var(--ll-text)]">
                      Fokus latihan:
                    </strong>{" "}
                    {stage.howToPrepare}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 8 Representative Practice Categories — Transparent Availability */}
      <section className="border-t border-[var(--ll-border)] bg-[var(--ll-surface)]">
        <div className="mx-auto max-w-[1360px] px-6 py-16 lg:px-10 lg:py-20">
          <div className="max-w-2xl">
            <p className="text-[12.5px] font-medium text-[var(--ll-text-secondary)]">
              Peta kategori latihan interview
            </p>
            <h2 className="mt-2 text-[28px] leading-[1.15] font-semibold tracking-[-0.02em] text-[var(--ll-text)] sm:text-[32px]">
              Status jujur 8 kompetensi yang dicakup LogicLab.
            </h2>
            <p className="mt-2.5 text-[14.5px] leading-[1.6] text-[var(--ll-text-secondary)]">
              Kami hanya membuka latihan dan paket simulasi setelah lingkungan
              eksekusi dan sistem penilaian deterministiknya terverifikasi.
            </p>
          </div>

          <div className="mt-8 overflow-x-auto rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-canvas)]">
            <table className="w-full border-collapse text-left text-[13.5px]">
              <thead>
                <tr className="border-b border-[var(--ll-border)] bg-[var(--ll-surface)] text-[12px] font-medium text-[var(--ll-text-secondary)]">
                  <th scope="col" className="w-52 px-4 py-3">
                    Kategori
                  </th>
                  <th scope="col" className="w-44 px-4 py-3">
                    Status saat ini
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Fokus &amp; cakupan terverifikasi
                  </th>
                  <th scope="col" className="w-40 px-4 py-3 text-right">
                    Akses
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--ll-border)] bg-[var(--ll-surface)]">
                {INTERVIEW_PRACTICE_CATEGORIES.map((cat) => (
                  <tr key={cat.id}>
                    <td className="px-4 py-4 align-top font-semibold text-[var(--ll-text)]">
                      {cat.title}
                    </td>
                    <td className="px-4 py-4 align-top text-[12.5px]">
                      <span className={statusTone(cat.status)}>
                        {cat.statusLabel}
                      </span>
                    </td>
                    <td className="px-4 py-4 align-top">
                      <p className="text-[var(--ll-text)]">{cat.summary}</p>
                      <p className="mt-1 text-[12.5px] text-[var(--ll-text-secondary)]">
                        {cat.currentScope}
                      </p>
                    </td>
                    <td className="px-4 py-4 text-right align-top">
                      {cat.href && cat.ctaLabel ? (
                        <Link
                          href={cat.href}
                          className="inline-flex items-center gap-1 text-[13px] font-medium text-[var(--ll-text)] underline underline-offset-4 hover:text-[var(--ll-text-secondary)]"
                        >
                          <span>{cat.ctaLabel}</span>
                          <IconArrowRight size={13} />
                        </Link>
                      ) : (
                        <span className="font-mono text-[12px] text-[var(--ll-text-secondary)]">
                          Belum dibuka
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Live Foundation Assessment Showcase */}
      <section className="border-t border-[var(--ll-border)]">
        <div className="mx-auto max-w-[1360px] px-6 py-16 lg:px-10 lg:py-20">
          <AssessmentShowcase />
        </div>
      </section>

      {/* Full Assessment Packages Roadmap */}
      <section className="border-t border-[var(--ll-border)] bg-[var(--ll-surface)]">
        <div className="mx-auto max-w-[1360px] px-6 py-16 lg:px-10 lg:py-20">
          <div className="max-w-2xl">
            <p className="text-[12.5px] font-medium text-[var(--ll-text-secondary)]">
              Paket simulasi assessment
            </p>
            <h2 className="mt-2 text-[26px] leading-[1.18] font-semibold tracking-[-0.02em] text-[var(--ll-text)] sm:text-[32px]">
              Paket aktif &amp; rencana ekspansi berikutnya.
            </h2>
          </div>

          <div className="mt-8 divide-y divide-[var(--ll-border)] border-y border-[var(--ll-border)]">
            {ASSESSMENT_PACKS.map((pack) => {
              const isAvailable = pack.status === "available";
              return (
                <div
                  key={pack.slug}
                  className="grid grid-cols-1 gap-4 py-6 lg:grid-cols-12 lg:items-center"
                >
                  <div className="lg:col-span-5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-[17px] font-semibold text-[var(--ll-text)]">
                        {pack.name}
                      </h3>
                      <span
                        className={`font-mono text-[11.5px] ${
                          isAvailable
                            ? "font-medium text-[var(--ll-success)]"
                            : "text-[var(--ll-text-secondary)]"
                        }`}
                      >
                        {isAvailable ? "Tersedia sekarang" : "Direncanakan"}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[13.5px] leading-[1.55] text-[var(--ll-text-secondary)]">
                      {pack.description}
                    </p>
                  </div>

                  <dl className="grid grid-cols-2 gap-4 text-[12.5px] sm:grid-cols-4 lg:col-span-5">
                    <div>
                      <dt className="text-[var(--ll-text-secondary)]">Durasi</dt>
                      <dd className="mt-0.5 font-mono font-medium text-[var(--ll-text)]">
                        {pack.duration}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[var(--ll-text-secondary)]">Soal</dt>
                      <dd className="mt-0.5 font-mono font-medium text-[var(--ll-text)]">
                        {pack.questions}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[var(--ll-text-secondary)]">Bahasa</dt>
                      <dd className="mt-0.5 font-mono text-[var(--ll-text)]">
                        {pack.language}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[var(--ll-text-secondary)]">Level</dt>
                      <dd className="mt-0.5 text-[var(--ll-text)]">
                        {pack.difficulty}
                      </dd>
                    </div>
                  </dl>

                  <div className="lg:col-span-2 lg:text-right">
                    {isAvailable ? (
                      <a
                        href={appPath("/app/assessments")}
                        className="inline-flex h-9 items-center gap-1.5 rounded-[6px] bg-[var(--ll-primary)] px-3.5 text-[13px] font-medium text-[var(--ll-primary-fg)] hover:bg-black"
                      >
                        <span>Buka paket</span>
                        <IconArrowRight size={13} />
                      </a>
                    ) : (
                      <span className="font-mono text-[12px] text-[var(--ll-text-secondary)]">
                        Belum dirilis
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <ClosingCta
        headline="Latih ketenangan berpikir sebelum hari tes tiba."
        description="Mulai dari soal latihan harian dulu, lalu uji konsistensimu di Foundation Coding Assessment 30 menit saat siap."
        secondaryHref="/guides"
        secondaryLabel="Baca panduan interview"
      />
    </SiteShell>
  );
}
