import { Head, Link, usePage } from '@inertiajs/react';

import { AppShell } from '@/layouts/AppShell';
import {
    type SharedProps,
    formatDifficulty,
    formatSubmissionStatus,
} from '@/types/logiclab';

interface NextAction {
    kind: string;
    slug: string;
    title: string;
    topic: string;
    difficulty: string;
    estimated_minutes: number;
    reason: string;
}

interface DueReviewRow {
    slug: string;
    title: string;
    reason: string;
    last_result: string;
    interval_days: number;
    due_label: string;
}

interface RecentAttemptRow {
    id: number;
    slug: string;
    title: string;
    mode: string;
    status: string;
    passed_count: number;
    total_count: number;
    created_label: string;
}

interface Props {
    needsOnboarding: boolean;
    dailyBudgetMinutes: number;
    targetRole: string | null;
    nextAction: NextAction | null;
    dueReviews: DueReviewRow[];
    recentAttempts: RecentAttemptRow[];
    summary: {
        totalPublished: number;
        uniqueSolved: number;
        independentSolved: number;
        dueReviewCount: number;
    };
}

export default function TodayShow({
    needsOnboarding,
    dailyBudgetMinutes,
    nextAction,
    dueReviews,
    recentAttempts,
    summary,
}: Props) {
    const { runnerConfigured } = usePage<SharedProps>().props;

    return (
        <AppShell title="Latihan hari ini">
            <Head title="Latihan hari ini — LogicLab" />

            <div className="space-y-8">
                <header className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[var(--ll-border)] pb-5">
                    <div>
                        <h1 className="text-[28px] leading-[1.2] font-semibold tracking-tight">
                            Latihan hari ini
                        </h1>
                        <p className="mt-1 text-[14px] text-[var(--ll-text-secondary)]">
                            Target harian {dailyBudgetMinutes} menit · {summary.uniqueSolved} dari{' '}
                            {summary.totalPublished} soal terselesaikan ({summary.independentSolved} mandiri).
                        </p>
                    </div>
                    {needsOnboarding && (
                        <Link
                            href="/onboarding"
                            className="rounded-md border border-[var(--ll-outline)] px-3.5 py-2 text-[13px] font-medium hover:bg-[var(--ll-muted)]"
                        >
                            Lengkapi rencana belajar
                        </Link>
                    )}
                </header>

                {!runnerConfigured && (
                    <div
                        role="status"
                        className="rounded-[8px] border border-[var(--ll-border)] bg-[var(--ll-muted)] px-4 py-3 text-[13px] text-[var(--ll-text)]"
                    >
                        <span className="font-medium text-[var(--ll-warning)]">
                            Layanan eksekusi kode belum aktif.
                        </span>{' '}
                        Kamu tetap dapat membaca soal, menulis draft, menyimpan catatan, dan meninjau
                        roadmap. Atur <code className="font-mono text-[12px]">JUDGE0_URL</code> di{' '}
                        <code className="font-mono text-[12px]">.env</code> untuk menjalankan kode secara
                        terisolasi.
                    </div>
                )}

                {/* Primary continuation action */}
                <section aria-labelledby="next-action-heading">
                    <h2 id="next-action-heading" className="text-[13px] font-medium text-[var(--ll-text-secondary)]">
                        Langkah berikutnya
                    </h2>

                    {nextAction ? (
                        <div className="mt-3 flex flex-col justify-between gap-5 rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)] p-6 sm:flex-row sm:items-center">
                            <div className="space-y-1.5">
                                <p className="text-[12px] text-[var(--ll-text-secondary)]">
                                    {nextAction.topic} · {formatDifficulty(nextAction.difficulty)} · ~
                                    {nextAction.estimated_minutes} menit
                                </p>
                                <h3 className="text-[20px] font-semibold tracking-tight">
                                    {nextAction.title}
                                </h3>
                                <p className="text-[14px] text-[var(--ll-text-secondary)]">
                                    {nextAction.reason}
                                </p>
                            </div>
                            <Link
                                href={`/app/challenges/${nextAction.slug}`}
                                className="inline-flex shrink-0 items-center justify-center rounded-md bg-[var(--ll-primary)] px-5 py-2.5 text-[14px] font-medium text-[var(--ll-primary-fg)] hover:bg-black"
                            >
                                {nextAction.kind === 'review'
                                    ? 'Ulangi soal'
                                    : nextAction.kind === 'continue'
                                      ? 'Lanjutkan latihan'
                                      : 'Mulai kerjakan'}
                            </Link>
                        </div>
                    ) : (
                        <div className="mt-3 rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)] p-6">
                            <p className="text-[15px] font-medium">
                                Semua soal terbit saat ini sudah selesai dikerjakan.
                            </p>
                            <p className="mt-1 text-[14px] text-[var(--ll-text-secondary)]">
                                Buka daftar soal atau halaman review untuk mengulang soal tanpa melihat
                                solusi.
                            </p>
                            <Link
                                href="/app/challenges"
                                className="mt-4 inline-block rounded-md border border-[var(--ll-outline)] px-4 py-2 text-[13px] font-medium hover:bg-[var(--ll-muted)]"
                            >
                                Lihat daftar soal
                            </Link>
                        </div>
                    )}
                </section>

                <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                    {/* Due review queue */}
                    <section aria-labelledby="due-reviews-heading">
                        <div className="flex items-baseline justify-between border-b border-[var(--ll-border)] pb-2.5">
                            <h2 id="due-reviews-heading" className="text-[16px] font-semibold">
                                Jatuh tempo review ({summary.dueReviewCount})
                            </h2>
                            <Link
                                href="/app/review"
                                className="text-[13px] text-[var(--ll-text-secondary)] underline underline-offset-4 hover:text-[var(--ll-text)]"
                            >
                                Semua jadwal
                            </Link>
                        </div>

                        {dueReviews.length === 0 ? (
                            <p className="py-6 text-[14px] text-[var(--ll-text-secondary)]">
                                Tidak ada soal yang jatuh tempo review hari ini.
                            </p>
                        ) : (
                            <ul className="divide-y divide-[var(--ll-border)]">
                                {dueReviews.map((item) => (
                                    <li
                                        key={item.slug}
                                        className="flex items-center justify-between gap-4 py-3.5"
                                    >
                                        <div className="min-w-0">
                                            <Link
                                                href={`/app/challenges/${item.slug}`}
                                                className="block truncate text-[14px] font-medium hover:underline"
                                            >
                                                {item.title}
                                            </Link>
                                            <p className="mt-0.5 text-[12px] text-[var(--ll-text-secondary)]">
                                                {item.reason} · interval {item.interval_days} hari
                                            </p>
                                        </div>
                                        <Link
                                            href={`/app/challenges/${item.slug}`}
                                            className="shrink-0 rounded-md border border-[var(--ll-outline)] px-3 py-1.5 text-[12px] font-medium hover:bg-[var(--ll-muted)]"
                                        >
                                            Ulangi
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>

                    {/* Recent attempts */}
                    <section aria-labelledby="recent-attempts-heading">
                        <div className="flex items-baseline justify-between border-b border-[var(--ll-border)] pb-2.5">
                            <h2 id="recent-attempts-heading" className="text-[16px] font-semibold">
                                Percobaan terakhir
                            </h2>
                            <Link
                                href="/app/progress"
                                className="text-[13px] text-[var(--ll-text-secondary)] underline underline-offset-4 hover:text-[var(--ll-text)]"
                            >
                                Lihat progres
                            </Link>
                        </div>

                        {recentAttempts.length === 0 ? (
                            <p className="py-6 text-[14px] text-[var(--ll-text-secondary)]">
                                Belum ada percobaan eksekusi atau submit. Mulai dari soal pertama di atas.
                            </p>
                        ) : (
                            <ul className="divide-y divide-[var(--ll-border)]">
                                {recentAttempts.map((attempt) => {
                                    const badge = formatSubmissionStatus(attempt.status);
                                    const toneClass =
                                        badge.tone === 'success'
                                            ? 'text-[var(--ll-success)]'
                                            : badge.tone === 'error'
                                              ? 'text-[var(--ll-error)]'
                                              : badge.tone === 'warning'
                                                ? 'text-[var(--ll-warning)]'
                                                : 'text-[var(--ll-text-secondary)]';

                                    return (
                                        <li
                                            key={attempt.id}
                                            className="flex items-center justify-between gap-4 py-3.5"
                                        >
                                            <div className="min-w-0">
                                                <Link
                                                    href={`/app/challenges/${attempt.slug}`}
                                                    className="block truncate text-[14px] font-medium hover:underline"
                                                >
                                                    {attempt.title}
                                                </Link>
                                                <p className="mt-0.5 text-[12px] text-[var(--ll-text-secondary)]">
                                                    {attempt.mode === 'submit' ? 'Submit' : 'Run'} ·{' '}
                                                    {attempt.passed_count}/{attempt.total_count} kasus ·{' '}
                                                    {attempt.created_label}
                                                </p>
                                            </div>
                                            <span className={`shrink-0 text-[12px] font-medium ${toneClass}`}>
                                                {badge.label}
                                            </span>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </section>
                </div>
            </div>
        </AppShell>
    );
}
