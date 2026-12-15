import { Head, Link } from '@inertiajs/react';

import { IconCheckCircle2, IconCircleDot, IconRotateCcw } from '@/components/Icons';
import { AppShell } from '@/layouts/AppShell';
import { formatChallengeNumber } from '@/types/logiclab';

interface TopicEvidenceRow {
    number: number;
    slug: string;
    name: string;
    total_challenges: number;
    attempted: number;
    solved_count: number;
    independent_solved: number;
    assisted_solved: number;
    reviewed_count: number;
    evidence_state: string;
}

interface Props {
    summary: {
        totalPublished: number;
        uniqueSolved: number;
        independentFirstSolves: number;
        assistedSolves: number;
        attemptedUnfinished: number;
        successfulReviews: number;
        totalSubmissions: number;
        dailyBudgetMinutes: number;
    };
    topicEvidence: TopicEvidenceRow[];
}

export default function ProgressIndex({ summary, topicEvidence }: Props) {
    return (
        <AppShell title="Progres">
            <Head title="Progres — LogicLab" />

            <div className="space-y-6">
                <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--ll-border)] pb-4">
                    <div>
                        <h1 className="text-[26px] leading-[1.2] font-semibold tracking-tight text-[var(--ll-text)]">
                            Progres berbasis bukti
                        </h1>
                        <p className="mt-1 text-[13.5px] text-[var(--ll-text-secondary)]">
                            Dihitung dari hasil submit yang benar-benar lolos test suite, membedakan penyelesaian
                            mandiri, dengan bantuan, percobaan berjalan, dan review ulang.
                        </p>
                    </div>
                    <p className="font-mono text-[12.5px] text-[var(--ll-text-secondary)] tabular-nums">
                        {summary.uniqueSolved}/{summary.totalPublished} soal lolos · {summary.totalSubmissions} total
                        submit
                    </p>
                </header>

                {/* Distinct real evidence metrics (never fabricated percentages or readiness scores) */}
                <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                    <div className="rounded-[8px] border border-[var(--ll-border)] bg-[var(--ll-surface)] px-4 py-3">
                        <dt className="flex items-center gap-1.5 text-[12px] text-[var(--ll-text-secondary)]">
                            <IconCheckCircle2 size={13} className="text-[var(--ll-success)]" />
                            <span>Selesai mandiri</span>
                        </dt>
                        <dd className="mt-1.5 font-mono text-[22px] leading-none font-semibold text-[var(--ll-text)] tabular-nums">
                            {summary.independentFirstSolves}
                        </dd>
                        <p className="mt-1 text-[11.5px] text-[var(--ll-text-secondary)]">Tanpa hint atau editorial</p>
                    </div>

                    <div className="rounded-[8px] border border-[var(--ll-border)] bg-[var(--ll-surface)] px-4 py-3">
                        <dt className="text-[12px] text-[var(--ll-text-secondary)]">Selesai dengan bantuan</dt>
                        <dd className="mt-1.5 font-mono text-[22px] leading-none font-semibold text-[var(--ll-text)] tabular-nums">
                            {summary.assistedSolves}
                        </dd>
                        <p className="mt-1 text-[11.5px] text-[var(--ll-text-secondary)]">
                            Membuka hint atau editorial
                        </p>
                    </div>

                    <div className="rounded-[8px] border border-[var(--ll-border)] bg-[var(--ll-surface)] px-4 py-3">
                        <dt className="flex items-center gap-1.5 text-[12px] text-[var(--ll-text-secondary)]">
                            <IconCircleDot size={13} className="text-[var(--ll-warning)]" />
                            <span>Dicoba (belum lolos)</span>
                        </dt>
                        <dd className="mt-1.5 font-mono text-[22px] leading-none font-semibold text-[var(--ll-text)] tabular-nums">
                            {summary.attemptedUnfinished}
                        </dd>
                        <p className="mt-1 text-[11.5px] text-[var(--ll-text-secondary)]">Sudah ada percobaan submit</p>
                    </div>

                    <div className="rounded-[8px] border border-[var(--ll-border)] bg-[var(--ll-surface)] px-4 py-3">
                        <dt className="flex items-center gap-1.5 text-[12px] text-[var(--ll-text-secondary)]">
                            <IconRotateCcw size={13} />
                            <span>Review berhasil</span>
                        </dt>
                        <dd className="mt-1.5 font-mono text-[22px] leading-none font-semibold text-[var(--ll-text)] tabular-nums">
                            {summary.successfulReviews}
                        </dd>
                        <p className="mt-1 text-[11.5px] text-[var(--ll-text-secondary)]">
                            Lolos mandiri saat jatuh tempo
                        </p>
                    </div>
                </dl>

                {/* Compact topic progress bars calculated from real completed challenges */}
                <section aria-labelledby="topic-bars-heading">
                    <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                        <h2 id="topic-bars-heading" className="text-[15px] font-semibold text-[var(--ll-text)]">
                            Ringkasan per topik
                        </h2>
                        <div className="flex items-center gap-4 text-[11.5px] text-[var(--ll-text-secondary)]">
                            <span className="inline-flex items-center gap-1.5">
                                <span className="h-2 w-2 rounded-[2px] bg-[var(--ll-primary)]" />
                                Mandiri
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <span className="h-2 w-2 rounded-[2px] bg-[var(--ll-outline)]" />
                                Dengan bantuan
                            </span>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        {topicEvidence.map((row) => {
                            const indPct =
                                row.total_challenges > 0
                                    ? Math.round((row.independent_solved / row.total_challenges) * 100)
                                    : 0;
                            const assistedPct =
                                row.total_challenges > 0
                                    ? Math.round((row.assisted_solved / row.total_challenges) * 100)
                                    : 0;

                            return (
                                <Link
                                    key={row.slug}
                                    href={`/app/challenges?topic=${row.slug}`}
                                    className="group block rounded-[8px] border border-[var(--ll-border)] bg-[var(--ll-surface)] px-4 py-3 transition-colors duration-150 hover:border-[var(--ll-outline)]"
                                >
                                    <div className="flex items-baseline justify-between gap-3">
                                        <div className="flex min-w-0 items-center gap-2">
                                            <span className="font-mono text-[11.5px] text-[var(--ll-text-secondary)] tabular-nums">
                                                {formatChallengeNumber(row.number)}
                                            </span>
                                            <span className="truncate text-[13.5px] font-medium text-[var(--ll-text)] group-hover:underline">
                                                {row.name}
                                            </span>
                                        </div>
                                        <span className="shrink-0 font-mono text-[12.5px] font-medium text-[var(--ll-text)] tabular-nums">
                                            {row.solved_count}/{row.total_challenges}
                                        </span>
                                    </div>

                                    <div
                                        className="mt-2 flex h-1.5 w-full overflow-hidden rounded-full bg-[var(--ll-muted)]"
                                        role="progressbar"
                                        aria-label={`Progres topik ${row.name}: ${row.solved_count} dari ${row.total_challenges} soal selesai`}
                                        aria-valuenow={row.solved_count}
                                        aria-valuemin={0}
                                        aria-valuemax={row.total_challenges}
                                    >
                                        {indPct > 0 && (
                                            <div
                                                className="h-full bg-[var(--ll-primary)]"
                                                style={{ width: `${indPct}%` }}
                                            />
                                        )}
                                        {assistedPct > 0 && (
                                            <div
                                                className="h-full bg-[var(--ll-outline)]"
                                                style={{ width: `${assistedPct}%` }}
                                            />
                                        )}
                                    </div>

                                    <div className="mt-2 flex items-center justify-between gap-2 text-[11.5px] text-[var(--ll-text-secondary)]">
                                        <span>{row.evidence_state}</span>
                                        <span className="tabular-nums">
                                            {row.independent_solved} mandiri · {row.assisted_solved} bantuan ·{' '}
                                            {row.reviewed_count} diulang
                                        </span>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                </section>

                {/* Detailed topic evidence table */}
                <section aria-labelledby="topic-evidence-heading">
                    <div className="mb-2.5">
                        <h2 id="topic-evidence-heading" className="text-[15px] font-semibold text-[var(--ll-text)]">
                            Tabel bukti per topik
                        </h2>
                        <p className="mt-0.5 text-[12.5px] text-[var(--ll-text-secondary)]">
                            Tahap bukti adalah heuristik latihan (Belum ada bukti → Mulai berlatih → Berkembang →
                            Terkonfirmasi ulang), bukan skor kelulusan interview.
                        </p>
                    </div>

                    <div className="overflow-x-auto rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)]">
                        <table className="w-full border-collapse text-left text-[13.5px]">
                            <thead>
                                <tr className="border-b border-[var(--ll-border)] bg-[var(--ll-canvas)]/70 text-[12px] font-medium text-[var(--ll-text-secondary)]">
                                    <th className="py-3 pr-3 pl-4">Topik</th>
                                    <th className="px-3 py-3 text-right">Dicoba</th>
                                    <th className="px-3 py-3 text-right">Mandiri</th>
                                    <th className="px-3 py-3 text-right">Dengan bantuan</th>
                                    <th className="px-3 py-3 text-right">Diulang</th>
                                    <th className="py-3 pr-4 pl-3">Status bukti</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--ll-border)]">
                                {topicEvidence.map((row) => (
                                    <tr
                                        key={row.slug}
                                        className="transition-colors duration-100 hover:bg-[var(--ll-muted)]/50"
                                    >
                                        <td className="py-3 pr-3 pl-4 font-medium text-[var(--ll-text)]">
                                            <Link
                                                href={`/app/challenges?topic=${row.slug}`}
                                                className="hover:underline"
                                            >
                                                {row.name}
                                            </Link>
                                        </td>
                                        <td className="px-3 py-3 text-right font-mono text-[13px] tabular-nums">
                                            {row.attempted}/{row.total_challenges}
                                        </td>
                                        <td className="px-3 py-3 text-right font-mono text-[13px] tabular-nums">
                                            {row.independent_solved}
                                        </td>
                                        <td className="px-3 py-3 text-right font-mono text-[13px] tabular-nums">
                                            {row.assisted_solved}
                                        </td>
                                        <td className="px-3 py-3 text-right font-mono text-[13px] tabular-nums">
                                            {row.reviewed_count}
                                        </td>
                                        <td className="py-3 pr-4 pl-3 text-[13px] text-[var(--ll-text-secondary)]">
                                            {row.evidence_state}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>
        </AppShell>
    );
}
