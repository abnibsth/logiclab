import { Head, Link } from '@inertiajs/react';

import { AppShell } from '@/layouts/AppShell';
import { formatDifficulty, formatSubmissionStatus } from '@/types/logiclab';

interface ReviewEntry {
    id: number;
    slug: string;
    title: string;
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
}

export default function ReviewIndex({ due, upcoming }: Props) {
    return (
        <AppShell title="Review terjadwal">
            <Head title="Review — LogicLab" />

            <div className="space-y-8">
                <header className="border-b border-[var(--ll-border)] pb-5">
                    <h1 className="text-[28px] leading-[1.2] font-semibold tracking-tight">
                        Review & pengulangan
                    </h1>
                    <p className="mt-1 text-[14px] text-[var(--ll-text-secondary)]">
                        Jadwal pengulangan otomatis (1, 3, 7, 14, 30 hari) berdasarkan hasil submit
                        mandiri dan soal yang masih gagal.
                    </p>
                </header>

                <section aria-labelledby="due-heading">
                    <h2 id="due-heading" className="text-[16px] font-semibold">
                        Jatuh tempo sekarang ({due.length})
                    </h2>

                    {due.length === 0 ? (
                        <p className="mt-3 rounded-[8px] border border-[var(--ll-border)] bg-[var(--ll-surface)] px-5 py-6 text-[14px] text-[var(--ll-text-secondary)]">
                            Tidak ada soal yang jatuh tempo saat ini. Selesaikan soal baru di{' '}
                            <Link href="/app/challenges" className="underline">
                                Daftar soal
                            </Link>{' '}
                            untuk mulai membangun jadwal retensi.
                        </p>
                    ) : (
                        <ul className="mt-3 divide-y divide-[var(--ll-border)] rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)]">
                            {due.map((item) => {
                                const status = formatSubmissionStatus(item.last_result);
                                return (
                                    <li
                                        key={item.id}
                                        className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
                                    >
                                        <div className="space-y-1">
                                            <Link
                                                href={`/app/challenges/${item.slug}`}
                                                className="text-[15px] font-semibold hover:underline"
                                            >
                                                {item.title}
                                            </Link>
                                            <p className="text-[13px] text-[var(--ll-text-secondary)]">
                                                {formatDifficulty(item.difficulty)} · {item.reason} · hasil
                                                terakhir: {status.label} · interval {item.interval_days} hari
                                            </p>
                                            {item.note && (
                                                <p className="mt-1 text-[12px] text-[var(--ll-text-secondary)]">
                                                    Catatan: {item.note}
                                                </p>
                                            )}
                                        </div>
                                        <Link
                                            href={`/app/challenges/${item.slug}`}
                                            className="inline-flex shrink-0 items-center justify-center rounded-md bg-[var(--ll-primary)] px-4 py-2 text-[13px] font-medium text-white hover:bg-black"
                                        >
                                            Ulangi soal
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </section>

                <section aria-labelledby="upcoming-heading">
                    <h2 id="upcoming-heading" className="text-[16px] font-semibold">
                        Terjadwal berikutnya ({upcoming.length})
                    </h2>

                    {upcoming.length === 0 ? (
                        <p className="mt-3 text-[14px] text-[var(--ll-text-secondary)]">
                            Belum ada jadwal review mendatang.
                        </p>
                    ) : (
                        <ul className="mt-3 divide-y divide-[var(--ll-border)] rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)]">
                            {upcoming.map((item) => (
                                <li
                                    key={item.id}
                                    className="flex items-center justify-between gap-4 px-5 py-3.5 text-[14px]"
                                >
                                    <div>
                                        <Link
                                            href={`/app/challenges/${item.slug}`}
                                            className="font-medium hover:underline"
                                        >
                                            {item.title}
                                        </Link>
                                        <p className="text-[12px] text-[var(--ll-text-secondary)]">
                                            Interval {item.interval_days} hari · {item.review_count}x review
                                            mandiri
                                        </p>
                                    </div>
                                    <span className="text-[12px] text-[var(--ll-text-secondary)]">
                                        {item.due_label}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>
        </AppShell>
    );
}
