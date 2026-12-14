import { Head, Link } from '@inertiajs/react';

import { AppShell } from '@/layouts/AppShell';
import { formatDifficulty } from '@/types/logiclab';

interface QuestionReport {
    versionId: number;
    slug: string;
    title: string;
    topic: string;
    difficulty: string;
    points: number;
    earnedPoints: number;
    submittedCount: number;
    status: string;
    passedCount: number;
    totalCount: number;
}

interface Props {
    session: {
        id: number;
        packTitle: string;
        roleLabel: string;
        status: string;
        scorePercent: number | null;
        startedAt: string;
        finishedAt: string | null;
        summary: {
            earnedPoints?: number;
            totalPoints?: number;
            scorePercent?: number;
            hasInfraFailure?: boolean;
            weakTopics?: string[];
            questions?: QuestionReport[];
        };
    };
}

export default function AssessmentResults({ session }: Props) {
    const questions = session.summary.questions ?? [];
    const weakTopics = session.summary.weakTopics ?? [];

    return (
        <AppShell title="Hasil assessment">
            <Head title={`Hasil — ${session.packTitle}`} />

            <div className="space-y-8">
                <header className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[var(--ll-border)] pb-5">
                    <div>
                        <p className="text-[12px] text-[var(--ll-text-secondary)]">
                            {session.roleLabel} · Status: {session.status}
                        </p>
                        <h1 className="mt-1 text-[28px] leading-[1.2] font-semibold tracking-tight">
                            {session.packTitle}
                        </h1>
                    </div>
                    <div className="text-right">
                        <p className="text-[12px] text-[var(--ll-text-secondary)]">Skor akhir</p>
                        <p className="font-mono text-[28px] font-semibold">
                            {session.scorePercent !== null ? `${session.scorePercent}%` : 'Belum lengkap'}
                        </p>
                        {session.summary.totalPoints !== undefined && (
                            <p className="font-mono text-[12px] text-[var(--ll-text-secondary)]">
                                {session.summary.earnedPoints ?? 0} / {session.summary.totalPoints} poin
                            </p>
                        )}
                    </div>
                </header>

                {session.summary.hasInfraFailure && (
                    <div
                        role="alert"
                        className="rounded-[8px] border border-[var(--ll-border)] bg-[var(--ll-muted)] p-4 text-[13px] text-[var(--ll-warning)]"
                    >
                        Sebagian eksekusi mengalami gangguan layanan runner sehingga hasil ditandai
                        belum lengkap, bukan dinilai nol secara sepihak.
                    </div>
                )}

                <section aria-labelledby="breakdown-heading">
                    <h2 id="breakdown-heading" className="text-[16px] font-semibold">
                        Rincian per soal
                    </h2>

                    <div className="mt-3 overflow-x-auto rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)]">
                        <table className="w-full border-collapse text-left text-[14px]">
                            <thead>
                                <tr className="border-b border-[var(--ll-border)] text-[12px] text-[var(--ll-text-secondary)]">
                                    <th className="px-4 py-3">Soal</th>
                                    <th className="px-4 py-3">Topik</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3">Poin</th>
                                    <th className="px-4 py-3 text-right">Tindak lanjut</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--ll-border)]">
                                {questions.map((q) => (
                                    <tr key={q.versionId}>
                                        <td className="px-4 py-3.5">
                                            <p className="font-medium">{q.title}</p>
                                            <p className="text-[12px] text-[var(--ll-text-secondary)]">
                                                {formatDifficulty(q.difficulty)} · {q.submittedCount}x submit
                                            </p>
                                        </td>
                                        <td className="px-4 py-3.5 text-[13px] text-[var(--ll-text-secondary)]">
                                            {q.topic}
                                        </td>
                                        <td className="px-4 py-3.5 text-[13px]">{q.status}</td>
                                        <td className="px-4 py-3.5 font-mono text-[13px]">
                                            {q.earnedPoints}/{q.points}
                                        </td>
                                        <td className="px-4 py-3.5 text-right text-[13px]">
                                            {q.slug && (
                                                <Link
                                                    href={`/app/challenges/${q.slug}`}
                                                    className="underline underline-offset-4"
                                                >
                                                    Latih ulang
                                                </Link>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>

                {weakTopics.length > 0 && (
                    <section className="rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)] p-5">
                        <h2 className="text-[15px] font-semibold">Topik yang disarankan diulang</h2>
                        <p className="mt-1 text-[14px] text-[var(--ll-text-secondary)]">
                            {weakTopics.join(' · ')}
                        </p>
                    </section>
                )}

                <div className="flex flex-wrap gap-3">
                    <Link
                        href="/app/assessments"
                        className="rounded-md border border-[var(--ll-outline)] px-4 py-2 text-[13px] font-medium hover:bg-[var(--ll-muted)]"
                    >
                        Kembali ke daftar simulasi
                    </Link>
                    <Link
                        href="/app/challenges"
                        className="rounded-md bg-[var(--ll-primary)] px-4 py-2 text-[13px] font-medium text-white hover:bg-black"
                    >
                        Buka daftar soal
                    </Link>
                </div>
            </div>
        </AppShell>
    );
}
