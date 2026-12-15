import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

import {
    IconAlertCircle,
    IconArrowRight,
    IconCheckCircle2,
    IconClock,
    IconCode2,
    IconTerminal,
    IconTimer,
} from '@/components/Icons';
import { AppShell } from '@/layouts/AppShell';
import { type SharedProps, formatAssessmentStatus } from '@/types/logiclab';

interface PackSummary {
    id: number;
    slug: string;
    title: string;
    role_label: string;
    description: string;
    duration_minutes: number;
    question_count: number;
    difficulty_label: string;
    language: string;
    rules: string[];
}

interface SessionHistoryRow {
    id: number;
    pack_title: string;
    status: string;
    score_percent: number | null;
    started_label: string;
    finished_label: string | null;
}

interface Props {
    packs: PackSummary[];
    activeSessionId: number | null;
    sessions: SessionHistoryRow[];
}

export default function AssessmentsIndex({ packs, activeSessionId, sessions }: Props) {
    const { runnerConfigured } = usePage<SharedProps>().props;
    const [confirmPackId, setConfirmPackId] = useState<number | null>(null);
    const [starting, setStarting] = useState(false);

    function handleStart(packId: number) {
        if (starting || !runnerConfigured) {
            return;
        }
        setStarting(true);
        router.post(
            `/app/assessments/${packId}/sessions`,
            {},
            {
                onFinish: () => setStarting(false),
            },
        );
    }

    return (
        <AppShell title="Simulasi">
            <Head title="Simulasi assessment — LogicLab" />

            <div className="space-y-6">
                <header className="border-b border-[var(--ll-border)] pb-4">
                    <h1 className="text-[26px] leading-[1.2] font-semibold tracking-tight text-[var(--ll-text)]">
                        Simulasi technical assessment
                    </h1>
                    <p className="mt-1 text-[13.5px] text-[var(--ll-text-secondary)]">
                        Uji kemampuan coding mandiri di bawah batas waktu server tanpa hint maupun editorial.
                    </p>
                </header>

                {activeSessionId && (
                    <div
                        role="status"
                        className="flex flex-wrap items-center justify-between gap-4 rounded-[10px] border border-[var(--ll-outline)] bg-[var(--ll-surface)] px-5 py-4"
                    >
                        <div className="flex items-center gap-2.5 text-[14px] font-medium text-[var(--ll-text)]">
                            <IconTimer size={16} />
                            <span>Kamu memiliki sesi simulasi yang sedang berlangsung.</span>
                        </div>
                        <Link
                            href={`/app/assessments/${activeSessionId}`}
                            className="inline-flex h-9 items-center gap-1.5 rounded-[6px] bg-[var(--ll-primary)] px-4 text-[13px] font-medium text-[var(--ll-primary-fg)] hover:bg-black"
                        >
                            <span>Lanjutkan sesi aktif</span>
                            <IconArrowRight size={14} />
                        </Link>
                    </div>
                )}

                {!runnerConfigured && !activeSessionId && (
                    <div
                        role="status"
                        className="flex items-start gap-2.5 rounded-[8px] border border-[var(--ll-border)] bg-[var(--ll-surface)] px-4 py-3 text-[13px] text-[var(--ll-text-secondary)]"
                    >
                        <IconAlertCircle size={16} className="mt-0.5 shrink-0 text-[var(--ll-warning)]" />
                        <p>
                            <span className="font-medium text-[var(--ll-text)]">
                                Mulai simulasi baru sedang dinonaktifkan sementara.
                            </span>{' '}
                            Layanan eksekusi kode sedang tidak tersedia sehingga batas waktu tidak dijalankan sampai
                            penilaian dapat diproses dengan adil.
                        </p>
                    </div>
                )}

                {/* Available functional assessment packs */}
                <section aria-labelledby="packs-heading" className="space-y-3">
                    <h2 id="packs-heading" className="text-[15px] font-semibold text-[var(--ll-text)]">
                        Paket tersedia
                    </h2>

                    {packs.length === 0 ? (
                        <div className="rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)] px-6 py-8 text-[14px] text-[var(--ll-text-secondary)]">
                            Belum ada paket simulasi yang siap dijalankan.
                        </div>
                    ) : (
                        packs.map((pack) => {
                            const isConfirming = confirmPackId === pack.id;
                            return (
                                <article
                                    key={pack.id}
                                    className="overflow-hidden rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)]"
                                >
                                    <div className="p-5 sm:p-6">
                                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                                            <div className="min-w-0 flex-1">
                                                <p className="text-[12px] font-medium text-[var(--ll-text-secondary)]">
                                                    {pack.role_label}
                                                </p>
                                                <h3 className="mt-1 text-[19px] font-semibold tracking-tight text-[var(--ll-text)]">
                                                    {pack.title}
                                                </h3>
                                                <p className="mt-1.5 max-w-[65ch] text-[13.5px] leading-relaxed text-[var(--ll-text-secondary)]">
                                                    {pack.description}
                                                </p>
                                            </div>

                                            {!activeSessionId && !isConfirming && (
                                                <button
                                                    type="button"
                                                    disabled={!runnerConfigured}
                                                    onClick={() => setConfirmPackId(pack.id)}
                                                    className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[6px] bg-[var(--ll-primary)] px-4 text-[13.5px] font-medium text-[var(--ll-primary-fg)] transition-colors duration-150 hover:bg-black disabled:cursor-not-allowed disabled:opacity-45"
                                                >
                                                    <span>Mulai simulasi</span>
                                                    <IconArrowRight size={14} />
                                                </button>
                                            )}
                                        </div>

                                        {/* Structured, non-redundant specifications */}
                                        <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-[var(--ll-border)] pt-4 sm:grid-cols-4">
                                            <div>
                                                <dt className="flex items-center gap-1.5 text-[11.5px] text-[var(--ll-text-secondary)]">
                                                    <IconTimer size={13} />
                                                    <span>Durasi</span>
                                                </dt>
                                                <dd className="mt-1 font-mono text-[13.5px] font-medium text-[var(--ll-text)] tabular-nums">
                                                    {pack.duration_minutes} menit
                                                </dd>
                                            </div>
                                            <div>
                                                <dt className="flex items-center gap-1.5 text-[11.5px] text-[var(--ll-text-secondary)]">
                                                    <IconCode2 size={13} />
                                                    <span>Jumlah soal</span>
                                                </dt>
                                                <dd className="mt-1 font-mono text-[13.5px] font-medium text-[var(--ll-text)] tabular-nums">
                                                    {pack.question_count} soal
                                                </dd>
                                            </div>
                                            <div>
                                                <dt className="text-[11.5px] text-[var(--ll-text-secondary)]">Level</dt>
                                                <dd className="mt-1 text-[13.5px] font-medium text-[var(--ll-text)]">
                                                    {pack.difficulty_label}
                                                </dd>
                                            </div>
                                            <div>
                                                <dt className="flex items-center gap-1.5 text-[11.5px] text-[var(--ll-text-secondary)]">
                                                    <IconTerminal size={13} />
                                                    <span>Bahasa</span>
                                                </dt>
                                                <dd className="mt-1 text-[13.5px] font-medium text-[var(--ll-text)]">
                                                    {pack.language}
                                                </dd>
                                            </div>
                                        </dl>
                                    </div>

                                    {/* Pre-assessment confirmation drawer */}
                                    {isConfirming && (
                                        <div
                                            role="region"
                                            aria-label="Konfirmasi sebelum memulai simulasi"
                                            className="border-t border-[var(--ll-border)] bg-[var(--ll-canvas)] px-5 py-4 sm:px-6"
                                        >
                                            <p className="text-[13.5px] font-semibold text-[var(--ll-text)]">
                                                Periksa aturan sebelum timer dimulai
                                            </p>
                                            <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-[13px] text-[var(--ll-text-secondary)]">
                                                <li>
                                                    Timer <strong>{pack.duration_minutes} menit</strong> dicatat di
                                                    server, tidak dapat dijeda, dan tetap berjalan meskipun halaman
                                                    dimuat ulang.
                                                </li>
                                                <li>
                                                    Hint, editorial, dan detail hidden test case dinonaktifkan selama
                                                    sesi berlangsung.
                                                </li>
                                                <li>
                                                    Draft tersimpan terakhir akan dikumpulkan otomatis ketika batas
                                                    waktu habis.
                                                </li>
                                                <li>
                                                    Jika terjadi gangguan layanan eksekusi saat tes, soal terkait
                                                    ditandai belum lengkap dan tidak dinilai salah.
                                                </li>
                                            </ul>

                                            <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => setConfirmPackId(null)}
                                                    className="inline-flex h-9 items-center rounded-[6px] border border-[var(--ll-border)] bg-[var(--ll-surface)] px-3.5 text-[13px] font-medium text-[var(--ll-text)] hover:border-[var(--ll-outline)] hover:bg-[var(--ll-muted)]"
                                                >
                                                    Batal
                                                </button>
                                                <button
                                                    type="button"
                                                    disabled={starting || !runnerConfigured}
                                                    onClick={() => handleStart(pack.id)}
                                                    className="inline-flex h-9 items-center gap-1.5 rounded-[6px] bg-[var(--ll-primary)] px-4 text-[13px] font-medium text-[var(--ll-primary-fg)] hover:bg-black disabled:opacity-50"
                                                >
                                                    <span>
                                                        {starting ? 'Memulai sesi...' : 'Ya, mulai timer sekarang'}
                                                    </span>
                                                    <IconArrowRight size={14} />
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </article>
                            );
                        })
                    )}
                </section>

                {/* Session history */}
                <section aria-labelledby="history-heading">
                    <div className="mb-2.5 flex items-center gap-2">
                        <h2 id="history-heading" className="text-[15px] font-semibold text-[var(--ll-text)]">
                            Riwayat sesi
                        </h2>
                        <span className="rounded-[5px] bg-[var(--ll-muted)] px-2 py-0.5 font-mono text-[11.5px] font-medium text-[var(--ll-text-secondary)] tabular-nums">
                            {sessions.length}
                        </span>
                    </div>

                    {sessions.length === 0 ? (
                        <div className="rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)] px-5 py-5 text-[13.5px] text-[var(--ll-text-secondary)]">
                            Belum ada riwayat simulasi.
                        </div>
                    ) : (
                        <div className="overflow-x-auto rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)]">
                            <table className="w-full border-collapse text-left text-[13.5px]">
                                <thead>
                                    <tr className="border-b border-[var(--ll-border)] bg-[var(--ll-canvas)]/70 text-[12px] font-medium text-[var(--ll-text-secondary)]">
                                        <th className="py-3 pr-3 pl-4">Paket</th>
                                        <th className="px-3 py-3">Status</th>
                                        <th className="px-3 py-3">Skor</th>
                                        <th className="px-3 py-3">Mulai</th>
                                        <th className="py-3 pr-4 pl-3 text-right">Laporan</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[var(--ll-border)]">
                                    {sessions.map((row) => {
                                        const meta = formatAssessmentStatus(row.status);
                                        const StatusIcon =
                                            meta.tone === 'success'
                                                ? IconCheckCircle2
                                                : meta.tone === 'warning'
                                                  ? IconAlertCircle
                                                  : IconClock;
                                        const toneClass =
                                            meta.tone === 'success'
                                                ? 'text-[var(--ll-success)]'
                                                : meta.tone === 'warning'
                                                  ? 'text-[var(--ll-warning)]'
                                                  : 'text-[var(--ll-text-secondary)]';

                                        return (
                                            <tr
                                                key={row.id}
                                                className="transition-colors duration-100 hover:bg-[var(--ll-muted)]/50"
                                            >
                                                <td className="py-3 pr-3 pl-4 font-medium text-[var(--ll-text)]">
                                                    {row.pack_title}
                                                </td>
                                                <td className="px-3 py-3">
                                                    <span
                                                        className={`inline-flex items-center gap-1.5 text-[12.5px] font-medium ${toneClass}`}
                                                    >
                                                        <StatusIcon size={14} />
                                                        <span>{meta.label}</span>
                                                    </span>
                                                </td>
                                                <td className="px-3 py-3 font-mono text-[13px] tabular-nums">
                                                    {row.score_percent !== null ? `${row.score_percent}%` : '—'}
                                                </td>
                                                <td className="px-3 py-3 text-[12.5px] text-[var(--ll-text-secondary)]">
                                                    {row.started_label}
                                                </td>
                                                <td className="py-3 pr-4 pl-3 text-right text-[13px]">
                                                    <Link
                                                        href={
                                                            row.status === 'active'
                                                                ? `/app/assessments/${row.id}`
                                                                : `/app/results/${row.id}`
                                                        }
                                                        className="font-medium text-[var(--ll-text)] underline underline-offset-4 hover:text-[var(--ll-text-secondary)]"
                                                    >
                                                        {row.status === 'active' ? 'Lanjutkan' : 'Lihat hasil'}
                                                    </Link>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </div>
        </AppShell>
    );
}
