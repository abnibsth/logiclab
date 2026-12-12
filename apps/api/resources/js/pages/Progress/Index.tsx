import { Head } from '@inertiajs/react';

import { AppShell } from '@/layouts/AppShell';

interface TopicEvidenceRow {
    slug: string;
    name: string;
    total_challenges: number;
    attempted: number;
    independent_solved: number;
    reviewed_count: number;
    evidence_state: string;
}

interface Props {
    summary: {
        uniqueSolved: number;
        independentFirstSolves: number;
        successfulReviews: number;
        totalSubmissions: number;
        dailyBudgetMinutes: number;
    };
    topicEvidence: TopicEvidenceRow[];
}

export default function ProgressIndex({ summary, topicEvidence }: Props) {
    return (
        <AppShell title="Progres belajar">
            <Head title="Progres — LogicLab" />

            <div className="space-y-8">
                <header className="border-b border-[var(--ll-border)] pb-5">
                    <h1 className="text-[28px] leading-[1.2] font-semibold tracking-tight">
                        Progres berbasis bukti
                    </h1>
                    <p className="mt-1 text-[14px] text-[var(--ll-text-secondary)]">
                        Hanya menghitung percobaan dan penyelesaian yang benar-benar lolos test suite.
                    </p>
                </header>

                <dl className="grid grid-cols-2 gap-6 border-b border-[var(--ll-border)] pb-6 sm:grid-cols-4">
                    <div>
                        <dt className="text-[12px] text-[var(--ll-text-secondary)]">Soal selesai unik</dt>
                        <dd className="mt-1 text-[24px] font-semibold">{summary.uniqueSolved}</dd>
                    </div>
                    <div>
                        <dt className="text-[12px] text-[var(--ll-text-secondary)]">
                            Selesai mandiri pertama
                        </dt>
                        <dd className="mt-1 text-[24px] font-semibold">
                            {summary.independentFirstSolves}
                        </dd>
                    </div>
                    <div>
                        <dt className="text-[12px] text-[var(--ll-text-secondary)]">Review lolos</dt>
                        <dd className="mt-1 text-[24px] font-semibold">{summary.successfulReviews}</dd>
                    </div>
                    <div>
                        <dt className="text-[12px] text-[var(--ll-text-secondary)]">Total submit</dt>
                        <dd className="mt-1 text-[24px] font-semibold">{summary.totalSubmissions}</dd>
                    </div>
                </dl>

                <section aria-labelledby="topic-evidence-heading">
                    <h2 id="topic-evidence-heading" className="text-[16px] font-semibold">
                        Bukti penguasaan per topik
                    </h2>
                    <p className="mt-1 text-[13px] text-[var(--ll-text-secondary)]">
                        Tahap bukti adalah heuristik latihan (No evidence → Practicing → Developing →
                        Reviewed), bukan sertifikasi kelulusan interview.
                    </p>

                    <div className="mt-4 overflow-x-auto rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)]">
                        <table className="w-full border-collapse text-left text-[14px]">
                            <thead>
                                <tr className="border-b border-[var(--ll-border)] text-[12px] font-medium text-[var(--ll-text-secondary)]">
                                    <th className="px-4 py-3">Topik</th>
                                    <th className="px-4 py-3">Dicoba</th>
                                    <th className="px-4 py-3">Mandiri</th>
                                    <th className="px-4 py-3">Diulang</th>
                                    <th className="px-4 py-3">Status bukti</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--ll-border)]">
                                {topicEvidence.map((row) => (
                                    <tr key={row.slug}>
                                        <td className="px-4 py-3.5 font-medium">{row.name}</td>
                                        <td className="px-4 py-3.5 font-mono text-[13px]">
                                            {row.attempted}/{row.total_challenges}
                                        </td>
                                        <td className="px-4 py-3.5 font-mono text-[13px]">
                                            {row.independent_solved}
                                        </td>
                                        <td className="px-4 py-3.5 font-mono text-[13px]">
                                            {row.reviewed_count}
                                        </td>
                                        <td className="px-4 py-3.5 text-[13px] text-[var(--ll-text-secondary)]">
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
