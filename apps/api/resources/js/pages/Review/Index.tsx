import { Head, Link } from '@inertiajs/react';

import { DifficultyIndicator } from '@/components/DifficultyIndicator';
import { IconAlertCircle, IconArrowRight, IconCheckCircle2, IconClock, IconRotateCcw } from '@/components/Icons';
import { AppShell } from '@/layouts/AppShell';
import { formatChallengeNumber, formatSubmissionStatus } from '@/types/logiclab';

interface ReviewEntry {
    id: number;
    number: number;
    slug: string;
    title: string;
    topic: string;
    difficulty: string;
    reason: string;
    last_result: string;
    interval_days: number;
    review_count: number;
    due_label: string;
    is_due: boolean;
    note: string | null;
}

interface Props {
    due: ReviewEntry[];
    upcoming: ReviewEntry[];
    counts: {
        due: number;
        upcoming: number;
        completedReviews: number;
    };
}

export default function ReviewIndex({ due, upcoming, counts }: Props) {
    const hasAnySchedule = due.length > 0 || upcoming.length > 0;

    return (
        <AppShell title="Review">
            <Head title="Review — LogicLab" />

            <div className="space-y-6">
                <header className="border-b border-[var(--ll-border)] pb-4">
                    <h1 className="text-[26px] leading-[1.2] font-semibold tracking-tight text-[var(--ll-text)]">
                        Review & pengulangan
                    </h1>
                    <p className="mt-1 text-[13.5px] text-[var(--ll-text-secondary)]">
                        Spaced repetition otomatis pada interval 1, 3, 7, 14, dan 30 hari dari hasil submit nyata.
                    </p>
                </header>

                {/* Actual due, upcoming, and completed review counts */}
                <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-[8px] border border-[var(--ll-border)] bg-[var(--ll-surface)] px-4 py-3">
                        <dt className="flex items-center gap-1.5 text-[12px] text-[var(--ll-text-secondary)]">
                            <IconRotateCcw size={13} />
                            <span>Jatuh tempo sekarang</span>
                        </dt>
                        <dd className="mt-1.5 font-mono text-[22px] leading-none font-semibold text-[var(--ll-text)] tabular-nums">
                            {counts.due}
                        </dd>
                    </div>
                    <div className="rounded-[8px] border border-[var(--ll-border)] bg-[var(--ll-surface)] px-4 py-3">
                        <dt className="flex items-center gap-1.5 text-[12px] text-[var(--ll-text-secondary)]">
                            <IconClock size={13} />
                            <span>Terjadwal berikutnya</span>
                        </dt>
                        <dd className="mt-1.5 font-mono text-[22px] leading-none font-semibold text-[var(--ll-text)] tabular-nums">
                            {counts.upcoming}
                        </dd>
                    </div>
                    <div className="rounded-[8px] border border-[var(--ll-border)] bg-[var(--ll-surface)] px-4 py-3">
                        <dt className="flex items-center gap-1.5 text-[12px] text-[var(--ll-text-secondary)]">
                            <IconCheckCircle2 size={13} />
                            <span>Review mandiri selesai</span>
                        </dt>
                        <dd className="mt-1.5 font-mono text-[22px] leading-none font-semibold text-[var(--ll-text)] tabular-nums">
                            {counts.completedReviews}
                        </dd>
                    </div>
                </dl>

                {!hasAnySchedule ? (
                    <section className="rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)] px-6 py-8">
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                            <div className="max-w-[60ch]">
                                <h2 className="text-[15px] font-semibold text-[var(--ll-text)]">
                                    Belum ada jadwal pengulangan
                                </h2>
                                <p className="mt-1 text-[13.5px] leading-relaxed text-[var(--ll-text-secondary)]">
                                    Jadwal muncul otomatis setelah kamu melakukan Submit: percobaan gagal atau dengan
                                    bantuan dijadwalkan ulang dalam 1 hari, sedangkan penyelesaian mandiri dimulai dari
                                    interval 3 hari lalu meningkat ke 7, 14, dan 30 hari.
                                </p>
                            </div>
                            <Link
                                href="/app/challenges"
                                className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[6px] bg-[var(--ll-primary)] px-4 text-[13px] font-medium text-[var(--ll-primary-fg)] hover:bg-black"
                            >
                                <span>Mulai latihan</span>
                                <IconArrowRight size={14} />
                            </Link>
                        </div>
                    </section>
                ) : (
                    <>
                        {/* Due now */}
                        <section aria-labelledby="due-heading">
                            <div className="mb-2.5 flex items-center gap-2">
                                <h2 id="due-heading" className="text-[15px] font-semibold text-[var(--ll-text)]">
                                    Jatuh tempo sekarang
                                </h2>
                                <span className="rounded-[5px] bg-[var(--ll-muted)] px-2 py-0.5 font-mono text-[11.5px] font-medium text-[var(--ll-text-secondary)] tabular-nums">
                                    {counts.due}
                                </span>
                            </div>

                            {due.length === 0 ? (
                                <div className="rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)] px-5 py-4 text-[13.5px] text-[var(--ll-text-secondary)]">
                                    Semua soal jatuh tempo sudah beres. Lihat jadwal mendatang di bawah.
                                </div>
                            ) : (
                                <ul className="divide-y divide-[var(--ll-border)] overflow-hidden rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)]">
                                    {due.map((item) => {
                                        const lastMeta = formatSubmissionStatus(item.last_result);
                                        const LastIcon =
                                            lastMeta.tone === 'success'
                                                ? IconCheckCircle2
                                                : lastMeta.tone === 'error' || lastMeta.tone === 'warning'
                                                  ? IconAlertCircle
                                                  : IconClock;
                                        const lastTone =
                                            lastMeta.tone === 'success'
                                                ? 'text-[var(--ll-success)]'
                                                : lastMeta.tone === 'error'
                                                  ? 'text-[var(--ll-error)]'
                                                  : lastMeta.tone === 'warning'
                                                    ? 'text-[var(--ll-warning)]'
                                                    : 'text-[var(--ll-text-secondary)]';

                                        return (
                                            <li
                                                key={item.id}
                                                className="flex flex-col justify-between gap-4 px-5 py-4 transition-colors duration-100 hover:bg-[var(--ll-muted)]/50 sm:flex-row sm:items-center"
                                            >
                                                <div className="min-w-0 flex-1 space-y-1">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <span className="font-mono text-[12px] text-[var(--ll-text-secondary)] tabular-nums">
                                                            {formatChallengeNumber(item.number)}
                                                        </span>
                                                        <Link
                                                            href={`/app/challenges/${item.slug}`}
                                                            className="text-[14.5px] font-semibold text-[var(--ll-text)] hover:underline"
                                                        >
                                                            {item.title}
                                                        </Link>
                                                        <span className="text-[12px] text-[var(--ll-text-secondary)]">
                                                            · {item.topic}
                                                        </span>
                                                    </div>

                                                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-[var(--ll-text-secondary)]">
                                                        <DifficultyIndicator difficulty={item.difficulty} />
                                                        <span>·</span>
                                                        <span>{item.reason}</span>
                                                        <span>·</span>
                                                        <span className={`inline-flex items-center gap-1 ${lastTone}`}>
                                                            <LastIcon size={13} />
                                                            <span>{lastMeta.label}</span>
                                                        </span>
                                                        <span>·</span>
                                                        <span className="font-mono tabular-nums">
                                                            interval {item.interval_days} hari ({item.due_label})
                                                        </span>
                                                    </div>

                                                    {item.note && (
                                                        <p className="mt-1.5 rounded-[6px] border border-[var(--ll-border)] bg-[var(--ll-canvas)] px-3 py-2 text-[12.5px] text-[var(--ll-text-secondary)]">
                                                            <span className="font-medium text-[var(--ll-text)]">
                                                                Catatan:
                                                            </span>{' '}
                                                            {item.note}
                                                        </p>
                                                    )}
                                                </div>

                                                <Link
                                                    href={`/app/challenges/${item.slug}`}
                                                    className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-[6px] bg-[var(--ll-primary)] px-4 text-[13px] font-medium text-[var(--ll-primary-fg)] hover:bg-black"
                                                >
                                                    <span>Ulangi soal</span>
                                                    <IconArrowRight size={14} />
                                                </Link>
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </section>

                        {/* Upcoming */}
                        <section aria-labelledby="upcoming-heading">
                            <div className="mb-2.5 flex items-center gap-2">
                                <h2 id="upcoming-heading" className="text-[15px] font-semibold text-[var(--ll-text)]">
                                    Terjadwal berikutnya
                                </h2>
                                <span className="rounded-[5px] bg-[var(--ll-muted)] px-2 py-0.5 font-mono text-[11.5px] font-medium text-[var(--ll-text-secondary)] tabular-nums">
                                    {counts.upcoming}
                                </span>
                            </div>

                            {upcoming.length === 0 ? (
                                <div className="rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)] px-5 py-4 text-[13.5px] text-[var(--ll-text-secondary)]">
                                    Belum ada jadwal review mendatang.
                                </div>
                            ) : (
                                <ul className="divide-y divide-[var(--ll-border)] overflow-hidden rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)]">
                                    {upcoming.map((item) => (
                                        <li
                                            key={item.id}
                                            className="flex items-center justify-between gap-4 px-5 py-3.5 text-[13.5px] transition-colors duration-100 hover:bg-[var(--ll-muted)]/50"
                                        >
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-mono text-[12px] text-[var(--ll-text-secondary)] tabular-nums">
                                                        {formatChallengeNumber(item.number)}
                                                    </span>
                                                    <Link
                                                        href={`/app/challenges/${item.slug}`}
                                                        className="truncate font-medium text-[var(--ll-text)] hover:underline"
                                                    >
                                                        {item.title}
                                                    </Link>
                                                    <span className="hidden text-[12px] text-[var(--ll-text-secondary)] sm:inline">
                                                        · {item.topic}
                                                    </span>
                                                </div>
                                                <p className="mt-0.5 text-[12px] text-[var(--ll-text-secondary)] tabular-nums">
                                                    Interval {item.interval_days} hari · {item.review_count}x review
                                                    mandiri
                                                </p>
                                            </div>
                                            <span className="shrink-0 font-mono text-[12px] text-[var(--ll-text-secondary)]">
                                                {item.due_label}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>
                    </>
                )}
            </div>
        </AppShell>
    );
}
