import type { Metadata } from "next";
import { Suspense } from "react";
import { ChallengeDirectory } from "@/components/ChallengeDirectory";
import { ClosingCta } from "@/components/ClosingCta";
import { SiteShell } from "@/components/SiteShell";
import { PUBLIC_CHALLENGES, PUBLIC_TOPICS } from "@/lib/challenges";
import { appPath } from "@/lib/config";

export const metadata: Metadata = {
  title: "Daftar Latihan (40 Soal)",
  description:
    "Jelajahi seluruh 40 soal terbit LogicLab mencakup dasar logika, string, array, hash map, stack, queue, pencarian, pengurutan, logika bisnis backend, dan debugging.",
  alternates: {
    canonical: "/challenges",
  },
  openGraph: {
    title: "Daftar Latihan (40 Soal) — LogicLab",
    description:
      "Baca spesifikasi, batasan input, dan contoh publik 40 soal JavaScript terkurasi tanpa perlu daftar terlebih dahulu.",
    url: "/challenges",
  },
};

function DirectoryFallback() {
  return (
    <div
      aria-busy="true"
      aria-label="Memuat direktori soal"
      className="space-y-4"
    >
      <div className="h-[72px] rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)]" />
      <div className="h-[420px] rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)]" />
    </div>
  );
}

export default function ChallengesPage() {
  return (
    <SiteShell>
      <section className="mx-auto max-w-[1360px] px-6 pt-12 pb-14 lg:px-10 lg:pt-16">
        <header className="grid grid-cols-1 gap-6 border-b border-[var(--ll-border)] pb-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="font-mono text-[12px] text-[var(--ll-text-secondary)]">
              Direktori publik · {PUBLIC_CHALLENGES.length} soal ·{" "}
              {PUBLIC_TOPICS.length} topik · JavaScript
            </p>
            <h1 className="mt-2.5 text-[clamp(30px,3.6vw,44px)] leading-[1.1] font-semibold tracking-[-0.025em] text-[var(--ll-text)]">
              Daftar latihan terkurasi.
            </h1>
            <p className="mt-3 max-w-[60ch] text-[15px] leading-[1.6] text-[var(--ll-text-secondary)]">
              Telusuri seluruh soal yang sudah terbit, baca kontrak fungsi,
              batasan input, dan contoh publiknya tanpa perlu masuk. Untuk
              menjalankan kode dan mengirim solusi terhadap kasus tersembunyi,
              buka soal di workspace setelah masuk.
            </p>
          </div>

          <div className="lg:col-span-4 lg:text-right">
            <p className="text-[12.5px] text-[var(--ll-text-secondary)]">
              Sudah punya akun?{" "}
              <a
                href={appPath("/app/challenges")}
                className="font-medium text-[var(--ll-text)] underline underline-offset-4 hover:text-[var(--ll-text-secondary)]"
              >
                Buka daftar dengan progresmu →
              </a>
            </p>
          </div>
        </header>

        <div className="mt-8">
          <Suspense fallback={<DirectoryFallback />}>
            <ChallengeDirectory />
          </Suspense>
        </div>
      </section>

      <ClosingCta
        headline="Siap mengerjakan soal pertama di editor?"
        description="Buat akun gratis untuk menyimpan draft otomatis, menjalankan test case publik maupun tersembunyi, dan melacak progres penyelesaian mandiri."
        secondaryHref="/curriculum"
        secondaryLabel="Lihat urutan kurikulum"
      />
    </SiteShell>
  );
}
