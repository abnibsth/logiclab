import type { Metadata } from "next";
import Link from "next/link";
import { ClosingCta } from "@/components/ClosingCta";
import { CurriculumJourney } from "@/components/CurriculumJourney";
import { IconArrowRight, IconRotateCcw } from "@/components/Icons";
import { SiteShell } from "@/components/SiteShell";
import {
  PUBLIC_TOPICS,
  formatChallengeNumber,
  formatDifficulty,
  getChallengesByTopic,
  getTopicBySlug,
} from "@/lib/challenges";
import { appPath } from "@/lib/config";

export const metadata: Metadata = {
  title: "Kurikulum & Roadmap 90 Hari",
  description:
    "Roadmap belajar 90 hari LogicLab yang terdiri dari 5 tahap, 7 topik berurutan dengan prasyarat, 40 soal JavaScript terkurasi, dan jadwal spaced repetition otomatis.",
  alternates: {
    canonical: "/curriculum",
  },
  openGraph: {
    title: "Kurikulum & Roadmap 90 Hari — LogicLab",
    description:
      "Urutan kurikulum bertahap dari fondasi pemrograman hingga logika bisnis backend, debugging, dan simulasi assessment berbatas waktu.",
    url: "/curriculum",
  },
};

const REVIEW_INTERVALS = [
  {
    day: "1 hari",
    trigger: "Gagal atau memakai hint/editorial",
    goal: "Mengulang cepat selagi pola kesalahan masih segar.",
  },
  {
    day: "3 hari",
    trigger: "Lolos mandiri pertama kali",
    goal: "Memastikan solusi benar-benar dipahami, bukan sekadar kebetulan.",
  },
  {
    day: "7 hari",
    trigger: "Review jatuh tempo ke-1 lolos mandiri",
    goal: "Memperkuat ingatan jangka menengah atas pola struktur data.",
  },
  {
    day: "14 hari",
    trigger: "Review jatuh tempo ke-2 lolos mandiri",
    goal: "Menguji kemampuan menulis ulang tanpa melihat catatan lama.",
  },
  {
    day: "30 hari",
    trigger: "Review jatuh tempo ke-3 lolos mandiri",
    goal: "Menjaga retensi jangka panjang menjelang masa rekrutmen.",
  },
];

export default function CurriculumPage() {
  return (
    <SiteShell>
      {/* Editorial page header */}
      <section className="mx-auto max-w-[1360px] px-6 pt-12 pb-12 lg:px-10 lg:pt-16">
        <div className="grid grid-cols-1 gap-8 border-b border-[var(--ll-border)] pb-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="font-mono text-[12px] text-[var(--ll-text-secondary)]">
              Kurikulum terstruktur · 5 tahap · 7 topik · 40 soal terbit
            </p>
            <h1 className="mt-2.5 text-[clamp(30px,3.6vw,44px)] leading-[1.1] font-semibold tracking-[-0.025em] text-[var(--ll-text)]">
              Urutan belajar 90 hari yang jelas dari fondasi hingga simulasi.
            </h1>
            <p className="mt-3.5 max-w-[60ch] text-[15px] leading-[1.6] text-[var(--ll-text-secondary)]">
              Setiap bab disusun mengikuti urutan pedagogis—bukan alfabetis—agar
              kemampuan membaca kontrak fungsi, memilih struktur data, dan
              menangani kasus batas terbangun lapis demi lapis. Prasyarat
              bersifat rekomendasi, tidak mengunci paksa.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
            <a
              href={appPath("/app/roadmap")}
              className="inline-flex h-10 items-center gap-2 rounded-[6px] bg-[var(--ll-primary)] px-4 text-[13.5px] font-medium text-[var(--ll-primary-fg)] transition-colors duration-150 hover:bg-black"
            >
              <span>Buka roadmap di aplikasi</span>
              <IconArrowRight size={14} />
            </a>
            <Link
              href="/challenges"
              className="inline-flex h-10 items-center rounded-[6px] border border-[var(--ll-border)] bg-[var(--ll-surface)] px-4 text-[13.5px] font-medium text-[var(--ll-text)] hover:border-[var(--ll-outline)]"
            >
              Direktori soal
            </Link>
          </div>
        </div>

        {/* 5-stage collapsible journey */}
        <div className="mt-10">
          <h2 className="text-[20px] font-semibold tracking-tight text-[var(--ll-text)]">
            Tahapan ritme 90 hari
          </h2>
          <CurriculumJourney />
        </div>
      </section>

      {/* Complete 7-topic syllabus & direct challenge map */}
      <section className="border-t border-[var(--ll-border)] bg-[var(--ll-surface)]">
        <div className="mx-auto max-w-[1360px] px-6 py-16 lg:px-10 lg:py-20">
          <div className="max-w-2xl">
            <p className="text-[12.5px] font-medium text-[var(--ll-text-secondary)]">
              Silabus lengkap per topik
            </p>
            <h2 className="mt-2 text-[28px] leading-[1.15] font-semibold tracking-[-0.02em] text-[var(--ll-text)] sm:text-[32px]">
              Tujuh bab aktif dan seluruh 40 soalnya.
            </h2>
            <p className="mt-2.5 text-[14.5px] leading-[1.6] text-[var(--ll-text-secondary)]">
              Klik judul soal mana pun untuk membaca deskripsi, kontrak fungsi,
              dan contoh publiknya sebelum masuk ke editor.
            </p>
          </div>

          <div className="mt-10 divide-y divide-[var(--ll-border)] border-y border-[var(--ll-border)]">
            {PUBLIC_TOPICS.map((topic) => {
              const challenges = getChallengesByTopic(topic.slug);
              const prereqNames = topic.prerequisites
                .map((slug) => getTopicBySlug(slug)?.name)
                .filter(Boolean);

              return (
                <div
                  key={topic.slug}
                  className="grid grid-cols-1 gap-6 py-8 lg:grid-cols-12"
                >
                  <div className="lg:col-span-4">
                    <div className="flex items-center gap-2 font-mono text-[12px] text-[var(--ll-text-secondary)]">
                      <span>Bab {String(topic.displayOrder).padStart(2, "0")}</span>
                      <span>·</span>
                      <span>Tahap {topic.stageNumber}</span>
                      <span>·</span>
                      <span>{challenges.length} soal</span>
                    </div>
                    <h3 className="mt-1.5 text-[19px] font-semibold tracking-tight text-[var(--ll-text)]">
                      {topic.name}
                    </h3>
                    <p className="mt-2 text-[13.5px] leading-[1.6] text-[var(--ll-text-secondary)]">
                      {topic.description}
                    </p>
                    <p className="mt-3 text-[12px] text-[var(--ll-text-secondary)]">
                      <span className="font-medium text-[var(--ll-text)]">
                        Prasyarat disarankan:
                      </span>{" "}
                      {prereqNames.length > 0
                        ? prereqNames.join(", ")
                        : "Tidak ada (titik awal)"}
                    </p>
                  </div>

                  <div className="lg:col-span-8">
                    <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {challenges.map((challenge) => (
                        <li key={challenge.slug}>
                          <Link
                            href={`/challenges/${challenge.slug}`}
                            className="flex items-center justify-between gap-3 rounded-[8px] border border-[var(--ll-border)] bg-[var(--ll-canvas)] px-3.5 py-2.5 text-[13px] transition-colors duration-150 hover:border-[var(--ll-outline)] hover:bg-[var(--ll-muted)]/60"
                          >
                            <span className="flex min-w-0 items-center gap-2.5">
                              <span className="font-mono text-[11.5px] text-[var(--ll-text-secondary)] tabular-nums">
                                #{formatChallengeNumber(challenge.number)}
                              </span>
                              <span className="truncate font-medium text-[var(--ll-text)]">
                                {challenge.title}
                              </span>
                            </span>
                            <span className="shrink-0 font-mono text-[11.5px] text-[var(--ll-text-secondary)]">
                              {formatDifficulty(challenge.difficulty)} · ~
                              {challenge.estimatedMinutes}m
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Spaced repetition & daily cadence */}
      <section className="border-t border-[var(--ll-border)]">
        <div className="mx-auto max-w-[1360px] px-6 py-16 lg:px-10 lg:py-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-4">
              <div className="inline-flex items-center gap-2 text-[12.5px] font-medium text-[var(--ll-text-secondary)]">
                <IconRotateCcw size={14} />
                <span>Retensi jangka panjang</span>
              </div>
              <h2 className="mt-2 text-[26px] leading-[1.18] font-semibold tracking-[-0.02em] text-[var(--ll-text)]">
                Jadwal review otomatis setelah setiap Submit.
              </h2>
              <p className="mt-3 text-[14px] leading-[1.6] text-[var(--ll-text-secondary)]">
                Menyelesaikan soal sekali belum cukup jika sebulan kemudian
                polanya lupa. LogicLab melacak apakah kamu lolos secara mandiri
                atau dengan bantuan hint/editorial, lalu menjadwalkan ulang
                secara deterministik.
              </p>
            </div>

            <div className="overflow-x-auto rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)] lg:col-span-8">
              <table className="w-full border-collapse text-left text-[13.5px]">
                <thead>
                  <tr className="border-b border-[var(--ll-border)] bg-[var(--ll-canvas)] text-[12px] font-medium text-[var(--ll-text-secondary)]">
                    <th scope="col" className="w-28 px-4 py-3">
                      Interval
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Pemicu otomatis
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Tujuan retensi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--ll-border)]">
                  {REVIEW_INTERVALS.map((row) => (
                    <tr key={row.day}>
                      <td className="px-4 py-3.5 font-mono font-semibold text-[var(--ll-text)]">
                        {row.day}
                      </td>
                      <td className="px-4 py-3.5 font-medium text-[var(--ll-text)]">
                        {row.trigger}
                      </td>
                      <td className="px-4 py-3.5 text-[var(--ll-text-secondary)]">
                        {row.goal}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      <ClosingCta
        headline="Mulai dari Bab 01 dan bangun konsistensi harian."
        description="Atur target 15, 30, atau 60 menit per hari saat onboarding, lalu biarkan dashboard Today menuntun soal berikutnya dan jadwal review jatuh tempo."
        secondaryHref="/interview"
        secondaryLabel="Lihat persiapan interview"
      />
    </SiteShell>
  );
}
