import Link from "next/link";
import { IconArrowLeft } from "@/components/Icons";
import { SiteShell } from "@/components/SiteShell";

export default function ChallengeNotFound() {
  return (
    <SiteShell>
      <section className="mx-auto max-w-[1360px] px-6 py-24 lg:px-10">
        <p className="font-mono text-[12.5px] text-[var(--ll-text-secondary)]">
          404 · Soal tidak ditemukan
        </p>
        <h1 className="mt-3 text-[32px] font-semibold tracking-tight text-[var(--ll-text)]">
          Soal yang kamu cari tidak tersedia di katalog publik.
        </h1>
        <p className="mt-3 max-w-[52ch] text-[15px] leading-[1.6] text-[var(--ll-text-secondary)]">
          Periksa kembali tautan URL atau jelajahi seluruh 40 soal terbit dari
          direktori latihan LogicLab.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/challenges"
            className="inline-flex h-10 items-center gap-2 rounded-[6px] bg-[var(--ll-primary)] px-4 text-[13.5px] font-medium text-[var(--ll-primary-fg)] hover:bg-black"
          >
            <IconArrowLeft size={14} />
            <span>Kembali ke daftar latihan</span>
          </Link>
          <Link
            href="/curriculum"
            className="inline-flex h-10 items-center rounded-[6px] border border-[var(--ll-border)] bg-[var(--ll-surface)] px-4 text-[13.5px] font-medium text-[var(--ll-text)] hover:border-[var(--ll-outline)]"
          >
            Lihat kurikulum
          </Link>
        </div>
      </section>
    </SiteShell>
  );
}
