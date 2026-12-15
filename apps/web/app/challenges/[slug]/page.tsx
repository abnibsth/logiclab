import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  IconArrowLeft,
  IconArrowRight,
  IconCode2,
  IconLock,
} from "@/components/Icons";
import { SiteShell } from "@/components/SiteShell";
import {
  PUBLIC_CHALLENGES,
  formatChallengeNumber,
  formatDifficulty,
  formatKind,
  getAdjacentChallenges,
  getChallengeBySlug,
  getTopicBySlug,
} from "@/lib/challenges";
import { appPath } from "@/lib/config";

interface ChallengePageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return PUBLIC_CHALLENGES.map((challenge) => ({
    slug: challenge.slug,
  }));
}

export async function generateMetadata({
  params,
}: ChallengePageProps): Promise<Metadata> {
  const { slug } = await params;
  const challenge = getChallengeBySlug(slug);

  if (!challenge) {
    return {
      title: "Soal tidak ditemukan",
      robots: { index: false, follow: false },
    };
  }

  const topic = getTopicBySlug(challenge.topicSlug);
  const num = formatChallengeNumber(challenge.number);

  return {
    title: `#${num} ${challenge.title} — Latihan JavaScript`,
    description: `${challenge.title} (${topic?.name ?? challenge.topicSlug}, ${formatDifficulty(challenge.difficulty)}, ~${challenge.estimatedMinutes} menit). ${challenge.statement}`,
    alternates: {
      canonical: `/challenges/${challenge.slug}`,
    },
    openGraph: {
      title: `#${num} ${challenge.title} — LogicLab`,
      description: challenge.statement,
      url: `/challenges/${challenge.slug}`,
    },
  };
}

async function ChallengeDetailContent({ params }: ChallengePageProps) {
  const { slug } = await params;
  const challenge = getChallengeBySlug(slug);

  if (!challenge) {
    notFound();
  }

  const topic = getTopicBySlug(challenge.topicSlug);
  const { previous, next } = getAdjacentChallenges(challenge.slug);
  const formattedNumber = formatChallengeNumber(challenge.number);

  return (
    <article className="mx-auto max-w-[1360px] px-6 pt-10 pb-16 lg:px-10 lg:pt-12">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-2 text-[12.5px] text-[var(--ll-text-secondary)]"
      >
        <Link href="/" className="hover:text-[var(--ll-text)]">
          Beranda
        </Link>
        <span aria-hidden="true">/</span>
        <Link href="/challenges" className="hover:text-[var(--ll-text)]">
          Latihan
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-mono text-[var(--ll-text)]">
          #{formattedNumber} {challenge.title}
        </span>
      </nav>

      {/* Title & metadata header */}
      <header className="mt-5 border-b border-[var(--ll-border)] pb-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px] text-[var(--ll-text-secondary)]">
          <span className="font-mono font-semibold text-[var(--ll-text)]">
            #{formattedNumber}
          </span>
          <span aria-hidden="true">·</span>
          <Link
            href={`/challenges?topic=${challenge.topicSlug}`}
            className="underline underline-offset-4 hover:text-[var(--ll-text)]"
          >
            {topic?.name ?? challenge.topicSlug}
          </Link>
          <span aria-hidden="true">·</span>
          <span className="font-medium text-[var(--ll-text)]">
            {formatDifficulty(challenge.difficulty)}
          </span>
          <span aria-hidden="true">·</span>
          <span>{formatKind(challenge.kind)}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono">~{challenge.estimatedMinutes} menit</span>
        </div>

        <h1 className="mt-2.5 text-[clamp(28px,3.2vw,40px)] leading-[1.12] font-semibold tracking-[-0.025em] text-[var(--ll-text)]">
          {challenge.title}
        </h1>
      </header>

      {/* Main split layout: Specification left, read-only starter & workspace CTA right */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left: Public problem description, constraints, public examples */}
        <div className="space-y-8 lg:col-span-7">
          <section aria-labelledby="statement-heading">
            <h2
              id="statement-heading"
              className="text-[13px] font-semibold tracking-tight text-[var(--ll-text-secondary)]"
            >
              Deskripsi soal
            </h2>
            <p className="mt-3 text-[15px] leading-[1.7] text-[var(--ll-text)]">
              {challenge.statement}
            </p>
          </section>

          <section
            aria-labelledby="constraints-heading"
            className="rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)] p-5"
          >
            <h2
              id="constraints-heading"
              className="text-[13px] font-semibold text-[var(--ll-text)]"
            >
              Kontrak fungsi &amp; batasan
            </h2>
            <p className="mt-2.5 font-mono text-[13px] text-[var(--ll-text)]">
              <span className="rounded-[5px] bg-[var(--ll-muted)] px-2 py-1">
                {challenge.functionSignature}
              </span>
            </p>
            <p className="mt-3 text-[13.5px] leading-[1.6] text-[var(--ll-text-secondary)]">
              {challenge.constraints}
            </p>
          </section>

          <section aria-labelledby="examples-heading">
            <h2
              id="examples-heading"
              className="text-[13px] font-semibold text-[var(--ll-text-secondary)]"
            >
              Contoh publik ({challenge.examples.length})
            </h2>
            <div className="mt-3 space-y-3">
              {challenge.examples.map((example, idx) => (
                <div
                  key={idx}
                  className="rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)] p-4 font-mono text-[13px]"
                >
                  <p className="font-sans text-[11.5px] font-medium text-[var(--ll-text-secondary)]">
                    Contoh {idx + 1}
                  </p>
                  <p className="mt-2 text-[var(--ll-text-secondary)]">
                    Input:{" "}
                    <span className="text-[var(--ll-text)]">
                      {example.input}
                    </span>
                  </p>
                  <p className="mt-1 text-[var(--ll-text-secondary)]">
                    Output:{" "}
                    <span className="font-medium text-[var(--ll-text)]">
                      {example.output}
                    </span>
                  </p>
                  {example.explanation && (
                    <p className="mt-2 border-t border-[var(--ll-border)] pt-2 font-sans text-[12.5px] text-[var(--ll-text-secondary)]">
                      {example.explanation}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>

          <section
            aria-labelledby="evaluation-note-heading"
            className="rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-muted)]/60 p-5 text-[13.5px]"
          >
            <div className="flex items-center gap-2 font-semibold text-[var(--ll-text)]">
              <IconLock size={15} />
              <h2 id="evaluation-note-heading">
                Cakupan pengujian &amp; kebijakan editorial
              </h2>
            </div>
            <p className="mt-2 leading-[1.6] text-[var(--ll-text-secondary)]">
              Soal ini memiliki{" "}
              <strong className="font-medium text-[var(--ll-text)]">
                {challenge.publicCaseCount} kasus publik
              </strong>{" "}
              dan{" "}
              <strong className="font-medium text-[var(--ll-text)]">
                {challenge.hiddenCaseCount} kasus tersembunyi
              </strong>{" "}
              yang hanya dievaluasi di sisi server saat Submit. Hint bertahap (3
              tingkat) dan editorial terkunci sampai kamu masuk dan membukanya
              secara sadar di workspace.
            </p>
          </section>
        </div>

        {/* Right: Read-only starter code & authenticated workspace entry */}
        <aside className="lg:sticky lg:top-24 lg:col-span-5">
          <div className="ll-dark-surface overflow-hidden rounded-[10px] border border-[var(--ll-editor-border)] bg-[var(--ll-editor-canvas)] text-[var(--ll-editor-text)]">
            <div className="flex items-center justify-between border-b border-[var(--ll-editor-border)] bg-[var(--ll-editor-surface)] px-4 py-3 text-[12px]">
              <span className="inline-flex items-center gap-2 font-mono text-[var(--ll-editor-text)]">
                <IconCode2 size={14} />
                <span>solution.js</span>
              </span>
              <span className="font-mono text-[11px] text-[var(--ll-editor-secondary)]">
                Starter code · baca-saja
              </span>
            </div>

            <pre className="overflow-x-auto p-5 font-mono text-[13px] leading-[1.65] text-[var(--ll-editor-text)]">
              {challenge.starterCode}
            </pre>

            <div className="border-t border-[var(--ll-editor-border)] bg-[var(--ll-editor-surface)] p-5">
              <p className="text-[13px] leading-[1.55] text-[var(--ll-editor-secondary)]">
                Masuk ke workspace untuk menulis solusi, menyimpan draft
                otomatis, menjalankan test case publik/kustom, dan melacak
                riwayat submit serta jadwal review.
              </p>

              <div className="mt-4 flex flex-col gap-2.5">
                <a
                  href={appPath(`/app/challenges/${challenge.slug}`)}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[6px] bg-[var(--ll-editor-text)] px-4 text-[14px] font-medium text-[var(--ll-text)] transition-colors duration-150 hover:bg-white"
                >
                  <span>Kerjakan di workspace</span>
                  <IconArrowRight size={15} />
                </a>
                <a
                  href={appPath("/register")}
                  className="inline-flex h-10 w-full items-center justify-center rounded-[6px] border border-[var(--ll-editor-border)] px-4 text-[13.5px] font-medium text-[var(--ll-editor-text)] transition-colors duration-150 hover:bg-[var(--ll-editor-canvas)]"
                >
                  Belum punya akun? Daftar gratis
                </a>
              </div>

              <p className="mt-3 text-center text-[11.5px] text-[var(--ll-editor-secondary)]">
                Memerlukan autentikasi akun LogicLab
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* Previous / Next challenge navigation in canonical curriculum order */}
      <nav
        aria-label="Navigasi antar soal"
        className="mt-12 grid grid-cols-1 gap-3 border-t border-[var(--ll-border)] pt-6 sm:grid-cols-2"
      >
        <div>
          {previous ? (
            <Link
              href={`/challenges/${previous.slug}`}
              className="group flex flex-col rounded-[8px] border border-[var(--ll-border)] bg-[var(--ll-surface)] p-4 transition-colors duration-150 hover:border-[var(--ll-outline)]"
            >
              <span className="inline-flex items-center gap-1.5 text-[12px] text-[var(--ll-text-secondary)]">
                <IconArrowLeft size={13} />
                <span>Soal sebelumnya</span>
              </span>
              <span className="mt-1 font-medium text-[var(--ll-text)] group-hover:underline underline-offset-4">
                #{formatChallengeNumber(previous.number)} {previous.title}
              </span>
            </Link>
          ) : (
            <Link
              href="/challenges"
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--ll-text-secondary)] hover:text-[var(--ll-text)]"
            >
              <IconArrowLeft size={14} />
              <span>Kembali ke daftar 40 soal</span>
            </Link>
          )}
        </div>

        <div className="sm:text-right">
          {next ? (
            <Link
              href={`/challenges/${next.slug}`}
              className="group flex flex-col items-start rounded-[8px] border border-[var(--ll-border)] bg-[var(--ll-surface)] p-4 transition-colors duration-150 hover:border-[var(--ll-outline)] sm:items-end"
            >
              <span className="inline-flex items-center gap-1.5 text-[12px] text-[var(--ll-text-secondary)]">
                <span>Soal berikutnya</span>
                <IconArrowRight size={13} />
              </span>
              <span className="mt-1 font-medium text-[var(--ll-text)] group-hover:underline underline-offset-4">
                #{formatChallengeNumber(next.number)} {next.title}
              </span>
            </Link>
          ) : (
            <Link
              href="/interview"
              className="group flex flex-col items-start rounded-[8px] border border-[var(--ll-border)] bg-[var(--ll-surface)] p-4 transition-colors duration-150 hover:border-[var(--ll-outline)] sm:items-end"
            >
              <span className="inline-flex items-center gap-1.5 text-[12px] text-[var(--ll-text-secondary)]">
                <span>Tahap selanjutnya</span>
                <IconArrowRight size={13} />
              </span>
              <span className="mt-1 font-medium text-[var(--ll-text)] group-hover:underline underline-offset-4">
                Persiapan &amp; Simulasi Interview
              </span>
            </Link>
          )}
        </div>
      </nav>
    </article>
  );
}

export default function ChallengeDetailPage({ params }: ChallengePageProps) {
  return (
    <SiteShell>
      <Suspense
        fallback={
          <div className="mx-auto max-w-[1360px] px-6 py-14 lg:px-10">
            <div className="h-8 w-48 rounded bg-[var(--ll-muted)]" />
            <div className="mt-6 h-80 rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)]" />
          </div>
        }
      >
        <ChallengeDetailContent params={params} />
      </Suspense>
    </SiteShell>
  );
}
