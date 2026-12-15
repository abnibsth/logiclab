import { Head, Link, usePage } from '@inertiajs/react';

import {
    IconAlertCircle,
    IconArrowRight,
    IconCheckCircle2,
    IconClock,
    IconFileEdit,
    IconRotateCcw,
    IconTarget,
    IconTerminal,
} from '@/components/Icons';
import { AppShell } from '@/layouts/AppShell';
import {
    type SharedProps,
    formatChallengeNumber,
    formatDifficulty,
    formatIndonesianDate,
    formatSubmissionStatus,
    formatTargetRole,
} from '@/types/logiclab';

interface NextAction {
    number: number;
    kind: string;
    slug: string;
    title: string;
    topic: string;
    difficulty: string;
    estimated_minutes: number;
    function_signature: string;
    has_draft: boolean;
    draft_updated_label: string | null;
    reason: string;
}

interface DueReviewRow {
    number: number;
    slug: string;
    title: string;
    topic: string;
    difficulty: string;
    reason: string;
    last_result: string;
    interval_days: number;
    due_label: string;
}

interface RecentAttemptRow {
    id: number;
    number: number;
    slug: string;
    title: string;
    topic: string;
    mode: string;
    status: string;
    passed_count: number;
    total_count: number;
    runtime_ms: number | null;
    created_label: string;
}

interface DailyProgress {
    budgetMinutes: number;
    completedTodayCount: number;
    estimatedMinutesToday: number;
    attemptsTodayCount: number;
    activeDraftCount: number;
}

interface Props {
    needsOnboarding: boolean;
    dailyBudgetMinutes: number;
    targetRole: string | null;
    timezone: string;
    localDateIso: string;
    nextAction: NextAction | null;
    dueReviews: DueReviewRow[];
    recentAttempts: RecentAttemptRow[];
    dailyProgress: DailyProgress;
    summary: {
        totalPublished: number;
        uniqueSolved: number;
        independentSolved: number;
        inProgressCount: number;
        dueReviewCount: number;
    };
}

export default function TodayShow({
    needsOnboarding,
    dailyBudgetMinutes,
    targetRole,
    localDateIso,
    nextAction,
    dueReviews,
    recentAttempts,
    dailyProgress,
    summary,
}: Props) {
    const { runnerConfigured } = usePage<SharedProps>().props;

    const budgetMinutes = dailyProgress.budgetMinutes > 0 ? dailyProgress.budgetMinutes : dailyBudgetMinutes;
    const dailyTimePercent = Math.min(100, Math.round((dailyProgress.estimatedMinutesToday / budgetMinutes) * 100));
    const dateLabel = formatIndonesianDate(localDateIso);
    const roleLabel = formatTargetRole(targetRole);

    const actionMeta = nextAction
        ? nextAction.kind === 'review'
            ? { eyebrow: 'Review jatuh tempo', cta: 'Ulangi soal', icon: IconRotateCcw }
            : nextAction.kind === 'continue'
              ? { eyebrow: 'Lanjutkan draft', cta: 'Lanjutkan latihan', icon: IconFileEdit }
              : { eyebrow: 'Langkah berikutnya', cta: 'Mulai kerjakan', icon: IconTerminal }
        : null;

    return (
        <AppShell title="Hari ini">
            <Head title="Latihan hari ini — LogicLab" />

            <div className="space-y-8">
                {/* Page heading & concise learning summary */}
                <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--ll-border)] pb-5">
                    <div>
                        <p className="text-[12.5px] font-medium text-[var(--ll-text-secondary)]">
                            {dateLabel} <span className="mx-1.5 text-[var(--ll-border)]">/</span> {roleLabel}
                        </p>
                        <h1 className="mt-1 text-[26px] leading-[1.2] font-semibold tracking-tight text-[var(--ll-text)] sm:text-[28px]">
                            Latihan hari ini
                        </h1>
                        <p className="mt-1.5 text-[14px] text-[var(--ll-text-secondary)]">
                            <span className="font-medium text-[var(--ll-text)] tabular-nums">
                                {summary.uniqueSolved}/{summary.totalPublished}
                            </span>{' '}
                            soal kurikulum selesai ({summary.independentSolved} mandiri)
                            {summary.inProgressCount > 0 && (
                                <>
                                    {' · '}
                                    <span className="tabular-nums">{summary.inProgressCount}</span> sedang dikerjakan
                                </>
                            )}
                            .
                        </p>
                    </div>

                    {needsOnboarding && (
                        <Link
                            href="/onboarding"
                            className="inline-flex h-9 items-center gap-1.5 rounded-[6px] border border-[var(--ll-outline)] bg-[var(--ll-surface)] px-3.5 text-[13px] font-medium text-[var(--ll-text)] transition-colors duration-150 hover:bg-[var(--ll-muted)]"
                        >
                            <span>Lengkapi rencana belajar</span>
                            <IconArrowRight size={14} />
                        </Link>
                    )}
                </header>

                {/* Concise learner-facing execution status notice (no technical config details) */}
                {!runnerConfigured && (
                    <div
                        role="status"
                        className="flex flex-col justify-between gap-3 rounded-[8px] border border-[var(--ll-border)] bg-[var(--ll-surface)] px-4 py-3 sm:flex-row sm:items-center"
                    >
                        <div className="flex items-start gap-2.5 text-[13px] leading-relaxed">
                            <IconAlertCircle size={16} className="mt-0.5 shrink-0 text-[var(--ll-warning)]" />
                            <p className="text-[var(--ll-text-secondary)]">
                                <span className="font-medium text-[var(--ll-text)]">
                                    Layanan eksekusi kode sedang tidak tersedia.
                                </span>{' '}
                                Kamu tetap bisa membaca soal, menulis solusi sebagai draft tersimpan otomatis, mencatat,
                                dan meninjau roadmap.
                            </p>
                        </div>
                        <Link
                            href="/app/challenges"
                            className="inline-flex shrink-0 items-center gap-1 text-[12.5px] font-medium text-[var(--ll-text)] underline underline-offset-4 hover:text-[var(--ll-text-secondary)]"
                        >
                            <span>Jelajahi soal</span>
                            <IconArrowRight size={13} />
                        </Link>
                    </div>
                )}

                {/* Asymmetric primary focus row: Dark editorial continue-learning hero + Compact daily target */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <section
                        aria-labelledby="next-action-heading"
                        className="ll-dark-surface flex flex-col justify-between rounded-[10px] border border-[var(--ll-editor-border)] bg-[var(--ll-editor-canvas)] p-6 text-[var(--ll-editor-text)] lg:col-span-8 lg:p-7"
                    >
                        {nextAction && actionMeta ? (
                            <>
                                <div>
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <div className="inline-flex items-center gap-2 text-[12px] font-medium tracking-wide text-[var(--ll-editor-secondary)] uppercase">
                                            <actionMeta.icon size={14} className="text-[var(--ll-editor-text)]" />
                                            <h2 id="next-action-heading">{actionMeta.eyebrow}</h2>
                                        </div>
                                        <div className="flex items-center gap-2.5 font-mono text-[12px] text-[var(--ll-editor-secondary)] tabular-nums">
                                            <span>#{formatChallengeNumber(nextAction.number)}</span>
                                            <span aria-hidden="true" className="text-[var(--ll-editor-border)]">
                                                |
                                            </span>
                                            <span>~{nextAction.estimated_minutes} mnt</span>
                                        </div>
                                    </div>

                                    <p className="mt-5 text-[13px] text-[var(--ll-editor-secondary)]">
                                        {nextAction.topic} · {formatDifficulty(nextAction.difficulty)}
                                    </p>

                                    <h3 className="mt-1.5 text-[24px] leading-[1.2] font-semibold tracking-tight text-[var(--ll-editor-text)] sm:text-[26px]">
                                        {nextAction.title}
                                    </h3>

                                    <p className="mt-2.5 max-w-[60ch] text-[14px] leading-relaxed text-[var(--ll-editor-secondary)]">
                                        {nextAction.reason}
                                    </p>

                                    <div className="mt-5 flex flex-wrap items-center gap-2.5">
                                        <code className="inline-flex max-w-full items-center truncate rounded-[6px] border border-[var(--ll-editor-border)] bg-[var(--ll-editor-surface)] px-3 py-1.5 font-mono text-[12.5px] text-[var(--ll-editor-text)]">
                                            {nextAction.function_signature}
                                        </code>
                                        {nextAction.has_draft && (
                                            <span className="inline-flex items-center gap-1.5 rounded-[6px] border border-[var(--ll-editor-border)] bg-[var(--ll-editor-muted)] px-2.5 py-1.5 text-[12px] text-[var(--ll-editor-warning)]">
                                                <IconFileEdit size={13} />
                                                <span>
                                                    Draft tersimpan
                                                    {nextAction.draft_updated_label
                                                        ? ` · ${nextAction.draft_updated_label}`
                                                        : ''}
                                                </span>
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--ll-editor-border)] pt-5">
                                    <Link
                                        href={`/app/challenges/${nextAction.slug}`}
                                        className="inline-flex h-10 items-center justify-center gap-2 rounded-[6px] bg-[var(--ll-editor-text)] px-5 text-[13.5px] font-medium text-[var(--ll-text)] transition-colors duration-150 hover:bg-white"
                                    >
                                        <span>{actionMeta.cta}</span>
                                        <IconArrowRight size={15} />
                                    </Link>

                                    <Link
                                        href="/app/challenges"
                                        className="text-[13px] text-[var(--ll-editor-secondary)] transition-colors duration-150 hover:text-[var(--ll-editor-text)]"
                                    >
                                        Pilih soal lain di daftar soal
                                    </Link>
                                </div>
                            </>
                        ) : (
                            <>
                                <div>
                                    <div className="inline-flex items-center gap-2 text-[12px] font-medium tracking-wide text-[var(--ll-editor-success)] uppercase">
                                        <IconCheckCircle2 size={14} />
                                        <h2 id="next-action-heading">Kurikulum selesai</h2>
                                    </div>
                                    <h3 className="mt-4 text-[24px] leading-[1.2] font-semibold tracking-tight text-[var(--ll-editor-text)]">
                                        Semua soal terbit sudah selesai dikerjakan.
                                    </h3>
                                    <p className="mt-2.5 max-w-[58ch] text-[14px] leading-relaxed text-[var(--ll-editor-secondary)]">
                                        Pertahankan ketajaman logika dengan mengulang soal tanpa melihat petunjuk atau
                                        mencoba simulasi evaluasi berbatas waktu.
                                    </p>
                                </div>

                                <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-[var(--ll-editor-border)] pt-5">
                                    <Link
                                        href="/app/assessments"
                                        className="inline-flex h-10 items-center gap-2 rounded-[6px] bg-[var(--ll-editor-text)] px-5 text-[13.5px] font-medium text-[var(--ll-text)] transition-colors duration-150 hover:bg-white"
                                    >
                                        <span>Buka simulasi</span>
                                        <IconArrowRight size={15} />
                                    </Link>
                                    <Link
                                        href="/app/review"
                                        className="inline-flex h-10 items-center rounded-[6px] border border-[var(--ll-editor-border)] px-4 text-[13.5px] font-medium text-[var(--ll-editor-text)] transition-colors duration-150 hover:bg-[var(--ll-editor-surface)]"
                                    >
                                        Jadwal review
                                    </Link>
                                </div>
                            </>
                        )}
                    </section>

                    {/* Compact daily target panel beside hero */}
                    <aside
                        aria-labelledby="daily-target-heading"
                        className="flex flex-col justify-between rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)] p-6 lg:col-span-4"
                    >
                        <div>
                            <div className="flex items-center justify-between gap-2">
                                <div className="inline-flex items-center gap-2">
                                    <IconTarget size={15} className="text-[var(--ll-text-secondary)]" />
                                    <h2
                                        id="daily-target-heading"
                                        className="text-[14px] font-semibold text-[var(--ll-text)]"
                                    >
                                        Target harian
                                    </h2>
                                </div>
                                <Link
                                    href="/app/settings"
                                    className="text-[12.5px] text-[var(--ll-text-secondary)] underline underline-offset-4 hover:text-[var(--ll-text)]"
                                >
                                    Ubah target
                                </Link>
                            </div>

                            {/* Real completed challenges today */}
                            <div className="mt-5">
                                <p className="text-[12px] font-medium text-[var(--ll-text-secondary)]">
                                    Soal selesai hari ini
                                </p>
                                <div className="mt-1 flex items-baseline gap-2">
                                    <span className="text-[28px] leading-none font-semibold tracking-tight text-[var(--ll-text)] tabular-nums">
                                        {dailyProgress.completedTodayCount}
                                    </span>
                                    <span className="text-[13px] text-[var(--ll-text-secondary)]">soal lolos</span>
                                </div>
                                <p className="mt-1.5 text-[12px] text-[var(--ll-text-secondary)]">
                                    Total kurikulum:{' '}
                                    <span className="font-medium text-[var(--ll-text)] tabular-nums">
                                        {summary.uniqueSolved}/{summary.totalPublished}
                                    </span>{' '}
                                    ({summary.independentSolved} mandiri)
                                </p>
                            </div>

                            {/* Separate real learning time estimate */}
                            <div className="mt-5 border-t border-[var(--ll-border)] pt-5">
                                <div className="flex items-baseline justify-between gap-2">
                                    <p className="text-[12px] font-medium text-[var(--ll-text-secondary)]">
                                        Estimasi waktu belajar
                                    </p>
                                    <p className="font-mono text-[13px] font-medium text-[var(--ll-text)] tabular-nums">
                                        {dailyProgress.estimatedMinutesToday}/{budgetMinutes} mnt
                                    </p>
                                </div>
                                <div
                                    className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--ll-muted)]"
                                    role="progressbar"
                                    aria-label="Progres target waktu belajar harian"
                                    aria-valuenow={dailyProgress.estimatedMinutesToday}
                                    aria-valuemin={0}
                                    aria-valuemax={budgetMinutes}
                                >
                                    <div
                                        className="h-full rounded-full bg-[var(--ll-primary)] transition-[width] duration-200"
                                        style={{ width: `${dailyTimePercent}%` }}
                                    />
                                </div>
                                <p className="mt-2 text-[12px] text-[var(--ll-text-secondary)]">
                                    Dihitung dari estimasi soal yang lolos hari ini.
                                </p>
                            </div>
                        </div>

                        <div className="mt-5 flex items-center justify-between gap-3 border-t border-[var(--ll-border)] pt-4 text-[12px] text-[var(--ll-text-secondary)]">
                            <span className="tabular-nums">{dailyProgress.attemptsTodayCount} percobaan hari ini</span>
                            <span className="tabular-nums">{dailyProgress.activeDraftCount} draft aktif</span>
                        </div>
                    </aside>
                </div>

                {/* Lower 2-column review queue & recent activity lists */}
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                    {/* Review queue */}
                    <section aria-labelledby="due-reviews-heading" className="lg:col-span-6">
                        <div className="mb-3 flex items-baseline justify-between gap-4">
                            <div className="flex items-center gap-2">
                                <h2
                                    id="due-reviews-heading"
                                    className="text-[15px] font-semibold tracking-tight text-[var(--ll-text)]"
                                >
                                    Antrean review
                                </h2>
                                <span className="rounded-[5px] bg-[var(--ll-muted)] px-2 py-0.5 font-mono text-[11.5px] font-medium text-[var(--ll-text-secondary)] tabular-nums">
                                    {summary.dueReviewCount}
                                </span>
                            </div>
                            <Link
                                href="/app/review"
                                className="text-[12.5px] text-[var(--ll-text-secondary)] underline underline-offset-4 hover:text-[var(--ll-text)]"
                            >
                                Semua jadwal
                            </Link>
                        </div>

                        <div className="overflow-hidden rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)]">
                            {dueReviews.length === 0 ? (
                                <div className="px-6 py-8">
                                    <div className="flex items-start gap-3">
                                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] bg-[var(--ll-muted)] text-[var(--ll-text-secondary)]">
                                            <IconRotateCcw size={15} />
                                        </span>
                                        <div>
                                            <p className="text-[14px] font-medium text-[var(--ll-text)]">
                                                Tidak ada soal jatuh tempo hari ini
                                            </p>
                                            <p className="mt-1 text-[13px] leading-relaxed text-[var(--ll-text-secondary)]">
                                                Soal yang selesai akan dijadwalkan ulang otomatis pada interval 1, 3, 7,
                                                14, dan 30 hari untuk memperkuat retensi.
                                            </p>
                                            <Link
                                                href="/app/review"
                                                className="mt-3 inline-flex items-center gap-1 text-[12.5px] font-medium text-[var(--ll-text)] underline underline-offset-4 hover:text-[var(--ll-text-secondary)]"
                                            >
                                                <span>Lihat jadwal mendatang</span>
                                                <IconArrowRight size={13} />
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <ul className="divide-y divide-[var(--ll-border)]">
                                    {dueReviews.map((item) => (
                                        <li
                                            key={item.slug}
                                            className="flex items-center justify-between gap-4 px-4 py-3.5 transition-colors duration-150 hover:bg-[var(--ll-muted)]/50"
                                        >
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center gap-2">
                                                    <span className="shrink-0 font-mono text-[12px] text-[var(--ll-text-secondary)] tabular-nums">
                                                        {formatChallengeNumber(item.number)}
                                                    </span>
                                                    <Link
                                                        href={`/app/challenges/${item.slug}`}
                                                        className="truncate text-[14px] font-medium text-[var(--ll-text)] hover:underline"
                                                    >
                                                        {item.title}
                                                    </Link>
                                                </div>
                                                <p className="mt-1 truncate text-[12px] text-[var(--ll-text-secondary)]">
                                                    {item.topic} · {item.reason} · interval {item.interval_days} hari
                                                </p>
                                            </div>
                                            <Link
                                                href={`/app/challenges/${item.slug}`}
                                                className="inline-flex h-8 shrink-0 items-center rounded-[6px] border border-[var(--ll-border)] bg-[var(--ll-surface)] px-3 text-[12.5px] font-medium text-[var(--ll-text)] transition-colors duration-150 hover:border-[var(--ll-outline)] hover:bg-[var(--ll-muted)]"
                                            >
                                                Ulangi
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </section>

                    {/* Recent activity */}
                    <section aria-labelledby="recent-attempts-heading" className="lg:col-span-6">
                        <div className="mb-3 flex items-baseline justify-between gap-4">
                            <h2
                                id="recent-attempts-heading"
                                className="text-[15px] font-semibold tracking-tight text-[var(--ll-text)]"
                            >
                                Aktivitas terakhir
                            </h2>
                            <Link
                                href="/app/progress"
                                className="text-[12.5px] text-[var(--ll-text-secondary)] underline underline-offset-4 hover:text-[var(--ll-text)]"
                            >
                                Lihat progres
                            </Link>
                        </div>

                        <div className="overflow-hidden rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)]">
                            {recentAttempts.length === 0 ? (
                                <div className="px-6 py-8">
                                    <div className="flex items-start gap-3">
                                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] bg-[var(--ll-muted)] text-[var(--ll-text-secondary)]">
                                            <IconClock size={15} />
                                        </span>
                                        <div>
                                            <p className="text-[14px] font-medium text-[var(--ll-text)]">
                                                Belum ada riwayat percobaan
                                            </p>
                                            <p className="mt-1 text-[13px] leading-relaxed text-[var(--ll-text-secondary)]">
                                                Setiap hasil Run code dan Submit dari workspace akan tercatat di sini
                                                beserta jumlah kasus uji yang lolos.
                                            </p>
                                            {nextAction && (
                                                <Link
                                                    href={`/app/challenges/${nextAction.slug}`}
                                                    className="mt-3 inline-flex items-center gap-1 text-[12.5px] font-medium text-[var(--ll-text)] underline underline-offset-4 hover:text-[var(--ll-text-secondary)]"
                                                >
                                                    <span>Mulai dari {nextAction.title}</span>
                                                    <IconArrowRight size={13} />
                                                </Link>
                                            )}
                                        </div>
                                    </div>
                                </div>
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

                                        const StatusIcon =
                                            badge.tone === 'success'
                                                ? IconCheckCircle2
                                                : badge.tone === 'error' || badge.tone === 'warning'
                                                  ? IconAlertCircle
                                                  : IconClock;

                                        return (
                                            <li
                                                key={attempt.id}
                                                className="flex items-center justify-between gap-4 px-4 py-3.5 transition-colors duration-150 hover:bg-[var(--ll-muted)]/50"
                                            >
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex items-center gap-2">
                                                        <span className="shrink-0 font-mono text-[12px] text-[var(--ll-text-secondary)] tabular-nums">
                                                            {formatChallengeNumber(attempt.number)}
                                                        </span>
                                                        <Link
                                                            href={`/app/challenges/${attempt.slug}`}
                                                            className="truncate text-[14px] font-medium text-[var(--ll-text)] hover:underline"
                                                        >
                                                            {attempt.title}
                                                        </Link>
                                                    </div>
                                                    <p className="mt-1 truncate text-[12px] text-[var(--ll-text-secondary)] tabular-nums">
                                                        {attempt.mode === 'submit' ? 'Submit' : 'Run code'} ·{' '}
                                                        {attempt.passed_count}/{attempt.total_count} kasus
                                                        {attempt.runtime_ms !== null ? ` · ${attempt.runtime_ms} ms` : ''} ·{' '}
                                                        {attempt.created_label}
                                                    </p>
                                                </div>
                                                <span
                                                    className={`inline-flex shrink-0 items-center gap-1.5 text-[12px] font-medium ${toneClass}`}
                                                >
                                                    <StatusIcon size={14} />
                                                    <span>{badge.label}</span>
                                                </span>
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </div>
                    </section>
                </div>
            </div>
        </AppShell>
    );
}
