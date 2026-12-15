import { Head, Link } from '@inertiajs/react';

import { DifficultyIndicator } from '@/components/DifficultyIndicator';
import { IconAlertCircle, IconCheckCircle2, IconClock } from '@/components/Icons';
import { AppShell } from '@/layouts/AppShell';
import { formatAssessmentQuestionStatus, formatAssessmentStatus } from '@/types/logiclab';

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
        startedLabel?: string;
        finishedLabel?: string | null;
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
    const sessionMeta = formatAssessmentStatus(session.status);

    return (
        <AppShell title="Hasil simulasi">
            <Head title={`Hasil — ${session.packTitle}`} />

            <div className="space-y-6">
                <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--ll-border)] pb-4">
                    <div>
                        <p className="text-[12.5px] text-[var(--ll-text-secondary)]">
                            {session.roleLabel} · Status: {sessionMeta.label}
                            {session.finishedLabel ? ` · Selesai ${session.finishedLabel}` : ''}
                        </p>
                        <h1 className="mt-1 text-[26px] leading-[1.2] font-semibold tracking-tight text-[var(--ll-text)]">
                            {session.packTitle}
                        </h1>
                    </div>

                    <div className="rounded-[8px] border border-[var(--ll-border)] bg-[var(--ll-surface)] px-4 py-2.5 text-right">
                        <p className="text-[11.5px] text-[var(--ll-text-secondary)]">Skor akhir</p>
                        <p className="mt-0.5 font-mono text-[24px] leading-none font-semibold text-[var(--ll-text)] tabular-nums">
                            {session.scorePercent !== null ? `${session.scorePercent}%` : 'Belum lengkap'}
                        </p>
                        {session.summary.totalPoints !== undefined && (
                            <p className="mt-1 font-mono text-[11.5px] text-[var(--ll-text-secondary)] tabular-nums">
                                {session.summary.earnedPoints ?? 0}/{session.summary.totalPoints} poin
                            </p>
                        )}
                    </div>
                </header>

                {session.summary.hasInfraFailure && (
                    <div
                        role="alert"
                        className="flex items-start gap-2.5 rounded-[8px] border border-[var(--ll-border)] bg-[var(--ll-surface)] px-4 py-3 text-[13px] text-[var(--ll-text-secondary)]"
                    >
                        <IconAlertCircle size={16} className="mt-0.5 shrink-0 text-[var(--ll-warning)]" />
                        <p>
                            <span className="font-medium text-[var(--ll-text)]">
                                Sebagian eksekusi mengalami gangguan layanan.
                            </span>{' '}
                            Soal yang terdampak ditandai belum lengkap dan tidak dinilai sebagai jawaban salah.
                        </p>
                    </div>
                )}

                <section aria-labelledby="breakdown-heading">
                    <h2 id="breakdown-heading" className="mb-2.5 text-[15px] font-semibold text-[var(--ll-text)]">
                        Rincian per soal
                    </h2>

                    <div className="overflow-x-auto rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)]">
                        <table className="w-full border-collapse text-left text-[13.5px]">
                            <thead>
                                <tr className="border-b border-[var(--ll-border)] bg-[var(--ll-canvas)]/70 text-[12px] font-medium text-[var(--ll-text-secondary)]">
                                    <th className="py-3 pr-3 pl-4">Soal</th>
                                    <th className="hidden px-3 py-3 md:table-cell">Topik</th>
                                    <th className="px-3 py-3">Status</th>
                                    <th className="px-3 py-3 text-right">Poin</th>
                                    <th className="py-3 pr-4 pl-3 text-right">Tindak lanjut</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--ll-border)]">
                                {questions.map((q) => {
                                    const qMeta = formatAssessmentQuestionStatus(q.status);
                                    const QIcon =
                                        qMeta.tone === 'success'
                                            ? IconCheckCircle2
                                            : qMeta.tone === 'error' || qMeta.tone === 'warning'
                                              ? IconAlertCircle
                                              : IconClock;
                                    const toneClass =
                                        qMeta.tone === 'success'
                                            ? 'text-[var(--ll-success)]'
                                            : qMeta.tone === 'error'
                                              ? 'text-[var(--ll-error)]'
                                              : qMeta.tone === 'warning'
                                                ? 'text-[var(--ll-warning)]'
                                                : 'text-[var(--ll-text-secondary)]';

                                    return (
                                        <tr
                                            key={q.versionId}
                                            className="transition-colors duration-100 hover:bg-[var(--ll-muted)]/50"
                                        >
                                            <td className="py-3 pr-3 pl-4">
                                                <p className="font-medium text-[var(--ll-text)]">{q.title}</p>
                                                <div className="mt-1 flex items-center gap-2 text-[12px] text-[var(--ll-text-secondary)]">
                                                    <DifficultyIndicator difficulty={q.difficulty} />
                                                    <span>·</span>
                                                    <span className="tabular-nums">{q.submittedCount}x submit</span>
                                                </div>
                                            </td>
                                            <td className="hidden px-3 py-3 text-[13px] text-[var(--ll-text-secondary)] md:table-cell">
                                                {q.topic}
                                            </td>
                                            <td className="px-3 py-3">
                                                <span
                                                    className={`inline-flex items-center gap-1.5 text-[12.5px] font-medium ${toneClass}`}
                                                >
                                                    <QIcon size={14} />
                                                    <span>{qMeta.label}</span>
                                                </span>
                                            </td>
                                            <td className="px-3 py-3 text-right font-mono text-[13px] tabular-nums">
                                                {q.earnedPoints}/{q.points}
                                            </td>
                                            <td className="py-3 pr-4 pl-3 text-right text-[13px]">
                                                {q.slug && (
                                                    <Link
                                                        href={`/app/challenges/${q.slug}`}
                                                        className="font-medium text-[var(--ll-text)] underline underline-offset-4 hover:text-[var(--ll-text-secondary)]"
                                                    >
                                                        Latih ulang
                                                    </Link>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </section>

                {weakTopics.length > 0 && (
                    <section className="rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)] px-5 py-4">
                        <h2 className="text-[14px] font-semibold text-[var(--ll-text)]">
                            Topik yang disarankan diulang
                        </h2>
                        <p className="mt-1 text-[13.5px] text-[var(--ll-text-secondary)]">{weakTopics.join(' · ')}</p>
                    </section>
                )}

                <div className="flex flex-wrap gap-3">
                    <Link
                        href="/app/assessments"
                        className="inline-flex h-9 items-center rounded-[6px] border border-[var(--ll-border)] bg-[var(--ll-surface)] px-4 text-[13px] font-medium text-[var(--ll-text)] hover:border-[var(--ll-outline)] hover:bg-[var(--ll-muted)]"
                    >
                        Kembali ke daftar simulasi
                    </Link>
                    <Link
                        href="/app/challenges"
                        className="inline-flex h-9 items-center rounded-[6px] bg-[var(--ll-primary)] px-4 text-[13px] font-medium text-[var(--ll-primary-fg)] hover:bg-black"
                    >
                        Buka daftar soal
                    </Link>
                </div>
            </div>
        </AppShell>
    );
}
