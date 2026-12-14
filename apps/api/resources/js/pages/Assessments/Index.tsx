import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

import { AppShell } from '@/layouts/AppShell';

interface PackSummary {
    id: number;
    slug: string;
    title: string;
    role_label: string;
    description: string;
    duration_minutes: number;
    question_count: number;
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
    const [confirmPackId, setConfirmPackId] = useState<number | null>(null);
    const [starting, setStarting] = useState(false);

    function handleStart(packId: number) {
        if (starting) return;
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
        <AppShell title="Simulasi assessment">
            <Head title="Simulasi assessment — LogicLab" />

            <div className="space-y-8">
                <header className="border-b border-[var(--ll-border)] pb-5">
                    <h1 className="text-[28px] leading-[1.2] font-semibold tracking-tight">
                        Simulasi technical assessment
                    </h1>
                    <p className="mt-1 text-[14px] text-[var(--ll-text-secondary)]">
                        Batas waktu dikendalikan oleh server dan tetap berjalan meskipun halaman dimuat
                        ulang. Hint dan editorial dinonaktifkan selama sesi berlangsung.
                    </p>
                </header>

                {activeSessionId && (
                    <div
                        role="status"
                        className="flex flex-wrap items-center justify-between gap-4 rounded-[10px] border border-[var(--ll-outline)] bg-[var(--ll-muted)] p-4"
                    >
                        <p className="text-[14px] font-medium">
                            Kamu masih memiliki sesi assessment yang sedang berjalan.
                        </p>
                        <Link
                            href={`/app/assessments/${activeSessionId}`}
                            className="rounded-md bg-[var(--ll-primary)] px-4 py-2 text-[13px] font-medium text-white hover:bg-black"
                        >
                            Lanjutkan sesi aktif →
                        </Link>
                    </div>
                )}

                <section aria-labelledby="packs-heading" className="space-y-4">
                    <h2 id="packs-heading" className="text-[16px] font-semibold">
                        Paket simulasi tersedia
                    </h2>

                    {packs.map((pack) => (
                        <div
                            key={pack.id}
                            className="rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)] p-6"
                        >
                            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                                <div className="space-y-1.5">
                                    <p className="text-[12px] text-[var(--ll-text-secondary)]">
                                        {pack.role_label} · {pack.question_count} soal ·{' '}
                                        {pack.duration_minutes} menit · JavaScript
                                    </p>
                                    <h3 className="text-[20px] font-semibold tracking-tight">
                                        {pack.title}
                                    </h3>
                                    <p className="max-w-2xl text-[14px] text-[var(--ll-text-secondary)]">
                                        {pack.description}
                                    </p>
                                </div>

                                {!activeSessionId && confirmPackId !== pack.id && (
                                    <button
                                        type="button"
                                        onClick={() => setConfirmPackId(pack.id)}
                                        className="shrink-0 rounded-md bg-[var(--ll-primary)] px-4 py-2 text-[14px] font-medium text-white hover:bg-black"
                                    >
                                        Mulai simulasi
                                    </button>
                                )}
                            </div>

                            {pack.rules.length > 0 && (
                                <ul className="mt-4 list-disc space-y-1 pl-5 text-[13px] text-[var(--ll-text-secondary)]">
                                    {pack.rules.map((rule, i) => (
                                        <li key={i}>{rule}</li>
                                    ))}
                                </ul>
                            )}

                            {confirmPackId === pack.id && (
                                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[8px] border border-[var(--ll-border)] bg-[var(--ll-canvas)] p-4 text-[13px]">
                                    <p>
                                        Batas waktu <strong>{pack.duration_minutes} menit</strong> berjalan
                                        setelah tes dimulai. Hint dan editorial tidak tersedia di sesi ini.
                                    </p>
                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setConfirmPackId(null)}
                                            className="rounded-md border border-[var(--ll-outline)] px-3 py-1.5 text-[13px]"
                                        >
                                            Batal
                                        </button>
                                        <button
                                            type="button"
                                            disabled={starting}
                                            onClick={() => handleStart(pack.id)}
                                            className="rounded-md bg-[var(--ll-primary)] px-4 py-1.5 text-[13px] font-medium text-white hover:bg-black disabled:opacity-50"
                                        >
                                            {starting ? 'Memulai...' : 'Ya, mulai timer sekarang'}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </section>

                <section aria-labelledby="history-heading">
                    <h2 id="history-heading" className="text-[16px] font-semibold">
                        Riwayat sesi ({sessions.length})
                    </h2>

                    {sessions.length === 0 ? (
                        <p className="mt-3 text-[14px] text-[var(--ll-text-secondary)]">
                            Belum ada riwayat simulasi.
                        </p>
                    ) : (
                        <div className="mt-3 overflow-x-auto rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)]">
                            <table className="w-full border-collapse text-left text-[14px]">
                                <thead>
                                    <tr className="border-b border-[var(--ll-border)] text-[12px] text-[var(--ll-text-secondary)]">
                                        <th className="px-4 py-3">Paket</th>
                                        <th className="px-4 py-3">Status</th>
                                        <th className="px-4 py-3">Skor</th>
                                        <th className="px-4 py-3">Mulai</th>
                                        <th className="px-4 py-3 text-right">Laporan</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[var(--ll-border)]">
                                    {sessions.map((row) => (
                                        <tr key={row.id}>
                                            <td className="px-4 py-3 font-medium">{row.pack_title}</td>
                                            <td className="px-4 py-3 text-[13px] text-[var(--ll-text-secondary)]">
                                                {row.status}
                                            </td>
                                            <td className="px-4 py-3 font-mono text-[13px]">
                                                {row.score_percent !== null
                                                    ? `${row.score_percent}%`
                                                    : '—'}
                                            </td>
                                            <td className="px-4 py-3 text-[13px] text-[var(--ll-text-secondary)]">
                                                {row.started_label}
                                            </td>
                                            <td className="px-4 py-3 text-right text-[13px]">
                                                <Link
                                                    href={
                                                        row.status === 'active'
                                                            ? `/app/assessments/${row.id}`
                                                            : `/app/results/${row.id}`
                                                    }
                                                    className="underline underline-offset-4"
                                                >
                                                    {row.status === 'active' ? 'Lanjutkan' : 'Lihat hasil'}
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </div>
        </AppShell>
    );
}
