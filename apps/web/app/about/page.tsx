import type { Metadata } from "next";
import Link from "next/link";
import { ClosingCta } from "@/components/ClosingCta";
import { IconArrowRight } from "@/components/Icons";
import { SiteShell } from "@/components/SiteShell";
import { WorkflowShowcase } from "@/components/WorkflowShowcase";

export const metadata: Metadata = {
  title: "Tentang LogicLab & Filosofi Belajar",
  description:
    "Misi dan filosofi belajar LogicLab: melatih kemampuan memecahkan masalah coding secara mandiri lewat evaluasi deterministik, spaced repetition, dan transparansi batas produk.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: "Tentang LogicLab & Filosofi Belajar",
    description:
      "Think first. Code better. Bagaimana LogicLab membantu junior developer melatih penalaran kode mandiri berbasis bukti.",
    url: "/about",
  },
};

const PRINCIPLES = [
  {
    number: "01",
    title: "Berpikir mandiri sebelum melihat solusi",
    detail:
      "Editorial dan referensi kode selalu terkunci secara default. Kamu bisa membuka hint 3 tahap secara berurutan bila buntu, tetapi sistem membedakan dengan jelas mana soal yang lolos mandiri dan mana yang diselesaikan dengan bantuan.",
  },
  {
    number: "02",
    title: "Evaluasi deterministik, bukan opini AI",
    detail:
      "Kebenaran kode diuji terhadap test case publik dan kasus batas tersembunyi di layanan eksekusi terisolasi. Gangguan infrastruktur dilaporkan secara jujur dan tidak pernah dihitung sebagai jawaban salah.",
  },
  {
    number: "03",
    title: "Retensi jangka panjang lewat pengulangan terjadwal",
    detail:
      "Menyelesaikan satu soal sekali tidak menjamin kamu masih bisa mengerjakannya tiga minggu kemudian. Spaced repetition (1, 3, 7, 14, dan 30 hari) membawa kembali soal pada waktu yang tepat untuk diuji ulang.",
  },
  {
    number: "04",
    title: "Progres berbasis bukti nyata",
    detail:
      "Kami menghindari skor kesiapan interview fiktif, leaderboard, atau metrik dangkal. Progres dihitung dari soal unik yang diselesaikan mandiri, review jatuh tempo yang berhasil, dan hasil simulasi berbatas waktu.",
  },
];

const PRODUCT_COMMITMENTS = [
  "Fokus pada mahasiswa akhir, fresh graduate, junior software engineer, dan junior backend developer Indonesia.",
  "Materi dan instruksi berbahasa Indonesia dengan terminologi teknis bahasa Inggris yang umum dipakai di industri.",
  "Kode latihan dan riwayat percobaan bersifat privat untuk masing-masing akun secara default.",
  "Fitur baru dan paket assessment baru hanya dipublikasikan setelah mesin evaluasi dan test suite-nya terverifikasi.",
];

const PRODUCT_NON_GOALS = [
  "Bukan kumpulan soal bocoran perusahaan tertentu dan tidak pernah menjamin kelulusan rekrutmen.",
  "Bukan alat pengawasan ujian atau proctoring kamera/browser untuk perusahaan perekrut.",
  "Tidak bergantung pada jawaban AI generatif untuk menilai kebenaran solusi.",
  "Tidak ada langganan berbayar atau paywall tersembunyi pada rilis saat ini.",
];

export default function AboutPage() {
  return (
    <SiteShell>
      {/* Mission Hero */}
      <section className="mx-auto max-w-[1360px] px-6 pt-12 pb-14 lg:px-10 lg:pt-16">
        <div className="grid grid-cols-1 gap-8 border-b border-[var(--ll-border)] pb-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="font-mono text-[12px] text-[var(--ll-text-secondary)]">
              Tentang LogicLab · Think first. Code better.
            </p>
            <h1 className="mt-2.5 text-[clamp(30px,3.8vw,48px)] leading-[1.08] font-semibold tracking-[-0.025em] text-[var(--ll-text)]">
              Ruang latihan yang mengutamakan cara berpikir, bukan sekadar kode
              yang cepat jadi.
            </h1>
            <p className="mt-4 max-w-[60ch] text-[15.5px] leading-[1.65] text-[var(--ll-text-secondary)]">
              Banyak calon engineer merasa lancar saat mengikuti video tutorial
              atau memakai AI untuk menghasilkan kode, namun langsung terhenti
              ketika diminta memecahkan masalah baru di sesi tes teknis.
              LogicLab dibangun untuk menjembatani jarak tersebut lewat siklus
              latihan harian yang tenang, fokus, dan terukur.
            </p>
          </div>

          <div className="lg:col-span-4 lg:text-right">
            <Link
              href="/challenges"
              className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[var(--ll-text)] underline underline-offset-4 hover:text-[var(--ll-text-secondary)]"
            >
              <span>Lihat seluruh 40 soal terbit</span>
              <IconArrowRight size={14} />
            </Link>
          </div>
        </div>

        {/* Learning Philosophy */}
        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-4">
            <p className="text-[12.5px] font-medium text-[var(--ll-text-secondary)]">
              Filosofi belajar
            </p>
            <h2 className="mt-2 text-[24px] leading-[1.2] font-semibold tracking-[-0.02em] text-[var(--ll-text)]">
              Empat prinsip di balik setiap fitur di LogicLab.
            </h2>
          </div>

          <ol className="divide-y divide-[var(--ll-border)] border-y border-[var(--ll-border)] lg:col-span-8">
            {PRINCIPLES.map((item) => (
              <li
                key={item.number}
                className="grid grid-cols-1 gap-3 py-5 sm:grid-cols-12"
              >
                <span className="font-mono text-[12.5px] text-[var(--ll-text-secondary)] sm:col-span-1">
                  {item.number}
                </span>
                <div className="sm:col-span-11">
                  <h3 className="text-[16.5px] font-semibold text-[var(--ll-text)]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-[14px] leading-[1.6] text-[var(--ll-text-secondary)]">
                    {item.detail}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Interactive 4-step workflow showcase */}
      <section className="border-t border-[var(--ll-border)] bg-[var(--ll-surface)]">
        <div className="mx-auto max-w-[1360px] px-6 py-16 lg:px-10 lg:py-20">
          <div className="max-w-2xl">
            <p className="text-[12.5px] font-medium text-[var(--ll-text-secondary)]">
              Alur kerja harian di aplikasi
            </p>
            <h2 className="mt-2 text-[28px] leading-[1.15] font-semibold tracking-[-0.02em] text-[var(--ll-text)] sm:text-[34px]">
              Satu siklus utuh dari memahami masalah sampai mengulang materi.
            </h2>
          </div>

          <WorkflowShowcase />
        </div>
      </section>

      {/* Transparent scope: Commitments vs Non-goals */}
      <section className="border-t border-[var(--ll-border)]">
        <div className="mx-auto max-w-[1360px] px-6 py-16 lg:px-10 lg:py-20">
          <div className="max-w-2xl">
            <p className="text-[12.5px] font-medium text-[var(--ll-text-secondary)]">
              Batasan &amp; kejujuran produk
            </p>
            <h2 className="mt-2 text-[26px] leading-[1.18] font-semibold tracking-[-0.02em] text-[var(--ll-text)] sm:text-[32px]">
              Apa yang menjadi komitmen kami—dan apa yang sengaja tidak kami
              janjikan.
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)] p-6">
              <h3 className="text-[15px] font-semibold text-[var(--ll-text)]">
                Komitmen LogicLab
              </h3>
              <ul className="mt-4 space-y-3 text-[14px] leading-[1.6] text-[var(--ll-text-secondary)]">
                {PRODUCT_COMMITMENTS.map((line) => (
                  <li key={line} className="flex gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ll-primary)]"
                    />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-muted)]/60 p-6">
              <h3 className="text-[15px] font-semibold text-[var(--ll-text)]">
                Yang bukan tujuan kami
              </h3>
              <ul className="mt-4 space-y-3 text-[14px] leading-[1.6] text-[var(--ll-text-secondary)]">
                {PRODUCT_NON_GOALS.map((line) => (
                  <li key={line} className="flex gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ll-outline)]"
                    />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <p className="mt-6 text-[13.5px] text-[var(--ll-text-secondary)]">
            Masih ada pertanyaan teknis tentang sistem penilaian, jadwal review,
            atau akses?{" "}
            <Link
              href="/faq"
              className="font-medium text-[var(--ll-text)] underline underline-offset-4 hover:text-[var(--ll-text-secondary)]"
            >
              Baca halaman FAQ →
            </Link>
          </p>
        </div>
      </section>

      <ClosingCta />
    </SiteShell>
  );
}
