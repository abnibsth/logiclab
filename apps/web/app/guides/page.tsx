import type { Metadata } from "next";
import Link from "next/link";
import { ClosingCta } from "@/components/ClosingCta";
import { IconArrowRight, IconBookOpen } from "@/components/Icons";
import { SiteShell } from "@/components/SiteShell";
import { INTERVIEW_GUIDES } from "@/lib/config";

export const metadata: Metadata = {
  title: "Panduan Persiapan Technical Interview",
  description:
    "Panduan praktis persiapan technical interview untuk junior software engineer dan backend developer: kerangka memecah soal, checklist edge case, peta pola algoritma, dan cara menjelaskan proyek.",
  alternates: {
    canonical: "/guides",
  },
  openGraph: {
    title: "Panduan Persiapan Technical Interview — LogicLab",
    description:
      "Referensi ringkas metodologi coding interview, edge case wajib, kompleksitas Big-O, dan komunikasi teknis.",
    url: "/guides",
  },
};

const COMPLEXITY_TABLE = [
  {
    pattern: "Hash Map / Set lookup",
    time: "O(1) rata-rata",
    space: "O(n)",
    useCase: "Two Sum, cek duplikat, frekuensi karakter, agregasi SKU",
  },
  {
    pattern: "Two Pointers / Sliding Window",
    time: "O(n)",
    space: "O(1) – O(k)",
    useCase: "Palindrom, merge array terurut, substring unik terpanjang",
  },
  {
    pattern: "Stack / Queue (pointer head)",
    time: "O(n)",
    space: "O(n)",
    useCase: "Validasi tanda kurung bersarang, simulasi antrean FIFO",
  },
  {
    pattern: "Binary Search",
    time: "O(log n)",
    space: "O(1)",
    useCase: "Mencari target atau batas nilai pada array yang sudah terurut",
  },
  {
    pattern: "Merge Sort / Interval Sort",
    time: "O(n log n)",
    space: "O(n)",
    useCase: "Pengurutan stabil tanpa sort bawaan, deteksi bentrok jadwal",
  },
];

export default function GuidesPage() {
  return (
    <SiteShell>
      <section className="mx-auto max-w-[1360px] px-6 pt-12 pb-16 lg:px-10 lg:pt-16">
        <header className="border-b border-[var(--ll-border)] pb-8">
          <p className="inline-flex items-center gap-2 font-mono text-[12px] text-[var(--ll-text-secondary)]">
            <IconBookOpen size={14} />
            <span>Panduan praktis · 4 topik inti + referensi Big-O</span>
          </p>
          <h1 className="mt-2.5 max-w-[24ch] text-[clamp(30px,3.6vw,44px)] leading-[1.1] font-semibold tracking-[-0.025em] text-[var(--ll-text)]">
            Panduan belajar &amp; strategi technical interview.
          </h1>
          <p className="mt-3.5 max-w-[60ch] text-[15px] leading-[1.6] text-[var(--ll-text-secondary)]">
            Ringkasan kerangka kerja yang bisa langsung dipraktikkan saat
            mengerjakan soal harian, menghadapi online assessment, atau
            menjelaskan keputusan teknis di sesi wawancara.
          </p>
        </header>

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left sticky table of contents */}
          <aside className="lg:sticky lg:top-24 lg:col-span-3">
            <p className="text-[12px] font-semibold text-[var(--ll-text)]">
              Daftar panduan
            </p>
            <nav aria-label="Navigasi panduan" className="mt-3">
              <ul className="space-y-2 border-l border-[var(--ll-border)] pl-4 text-[13.5px] text-[var(--ll-text-secondary)]">
                {INTERVIEW_GUIDES.map((guide) => (
                  <li key={guide.id}>
                    <a
                      href={`#${guide.id}`}
                      className="block py-0.5 transition-colors duration-150 hover:text-[var(--ll-text)]"
                    >
                      <span className="mr-1.5 font-mono text-[11.5px]">
                        {guide.number}
                      </span>
                      {guide.category}
                    </a>
                  </li>
                ))}
                <li>
                  <a
                    href="#referensi-kompleksitas"
                    className="block py-0.5 transition-colors duration-150 hover:text-[var(--ll-text)]"
                  >
                    <span className="mr-1.5 font-mono text-[11.5px]">05</span>
                    Referensi Big-O
                  </a>
                </li>
              </ul>
            </nav>
          </aside>

          {/* Right main guides column */}
          <div className="space-y-12 lg:col-span-9">
            {INTERVIEW_GUIDES.map((guide) => (
              <article
                key={guide.id}
                id={guide.id}
                className="scroll-mt-24 rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)] p-6 sm:p-8"
              >
                <p className="font-mono text-[12px] text-[var(--ll-text-secondary)]">
                  Panduan {guide.number} · {guide.category}
                </p>
                <h2 className="mt-2 text-[22px] leading-[1.2] font-semibold tracking-tight text-[var(--ll-text)] sm:text-[26px]">
                  {guide.title}
                </h2>
                <p className="mt-2.5 max-w-[66ch] text-[14.5px] leading-[1.6] text-[var(--ll-text-secondary)]">
                  {guide.summary}
                </p>

                <ol className="mt-6 divide-y divide-[var(--ll-border)] border-y border-[var(--ll-border)]">
                  {guide.points.map((point) => (
                    <li key={point.heading} className="py-4">
                      <h3 className="text-[15px] font-semibold text-[var(--ll-text)]">
                        {point.heading}
                      </h3>
                      <p className="mt-1.5 text-[13.5px] leading-[1.6] text-[var(--ll-text-secondary)]">
                        {point.detail}
                      </p>
                    </li>
                  ))}
                </ol>

                <div className="mt-5 flex flex-wrap items-center gap-2 text-[12.5px]">
                  <span className="font-medium text-[var(--ll-text-secondary)]">
                    Praktikkan di soal:
                  </span>
                  {guide.practiceLinks.map((link) => (
                    <Link
                      key={link.slug}
                      href={`/challenges/${link.slug}`}
                      className="inline-flex items-center gap-1 rounded-[5px] border border-[var(--ll-border)] bg-[var(--ll-canvas)] px-2.5 py-1 font-medium text-[var(--ll-text)] transition-colors duration-150 hover:border-[var(--ll-outline)] hover:bg-[var(--ll-muted)]"
                    >
                      <span>{link.title}</span>
                      <IconArrowRight size={12} />
                    </Link>
                  ))}
                </div>
              </article>
            ))}

            {/* Big-O quick reference */}
            <article
              id="referensi-kompleksitas"
              className="scroll-mt-24 rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)] p-6 sm:p-8"
            >
              <p className="font-mono text-[12px] text-[var(--ll-text-secondary)]">
                Referensi 05 · Kompleksitas
              </p>
              <h2 className="mt-2 text-[22px] leading-[1.2] font-semibold tracking-tight text-[var(--ll-text)] sm:text-[26px]">
                Tabel ringkas pola &amp; kompleksitas Big-O
              </h2>
              <p className="mt-2 text-[14px] leading-[1.6] text-[var(--ll-text-secondary)]">
                Gunakan tabel ini sebagai pegangan saat membandingkan trade-off
                waktu dan ruang selama wawancara.
              </p>

              <div className="mt-5 overflow-x-auto rounded-[8px] border border-[var(--ll-border)]">
                <table className="w-full border-collapse text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-[var(--ll-border)] bg-[var(--ll-canvas)] text-[12px] font-medium text-[var(--ll-text-secondary)]">
                      <th scope="col" className="px-4 py-2.5">
                        Pola / Struktur data
                      </th>
                      <th scope="col" className="px-4 py-2.5">
                        Waktu
                      </th>
                      <th scope="col" className="px-4 py-2.5">
                        Ruang
                      </th>
                      <th scope="col" className="px-4 py-2.5">
                        Contoh penerapan
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--ll-border)]">
                    {COMPLEXITY_TABLE.map((row) => (
                      <tr key={row.pattern}>
                        <td className="px-4 py-3 font-medium text-[var(--ll-text)]">
                          {row.pattern}
                        </td>
                        <td className="px-4 py-3 font-mono text-[var(--ll-text)]">
                          {row.time}
                        </td>
                        <td className="px-4 py-3 font-mono text-[var(--ll-text-secondary)]">
                          {row.space}
                        </td>
                        <td className="px-4 py-3 text-[var(--ll-text-secondary)]">
                          {row.useCase}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </article>
          </div>
        </div>
      </section>

      <ClosingCta
        headline="Teori baru menempel saat langsung ditulis menjadi kode."
        description="Pilih satu soal dari daftar latihan dan terapkan kerangka 5 langkah serta checklist edge case di atas."
        secondaryHref="/challenges"
        secondaryLabel="Pilih soal latihan"
      />
    </SiteShell>
  );
}
