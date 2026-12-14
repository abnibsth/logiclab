import { Head, router } from '@inertiajs/react';

import { AppShell } from '@/layouts/AppShell';
import { formatSubmissionStatus } from '@/types/logiclab';

interface AdminExecutionRow {
    id: number;
    challenge_title: string;
    user_email: string;
    mode: string;
    status: string;
    passed_count: number;
    total_count: number;
    runtime_ms: number | null;
    error_message: string | null;
    created_label: string;
    retryable: boolean;
}

interface Props {
    executions: AdminExecutionRow[];
    health: {
        judge0Configured: boolean;
        queuedOrRunning: number;
        infraFailures: number;
        totalExecutions: number;
    };
}

export default function AdminExecutions({ executions, health }: Props) {
    function retry(id: number) {
        router.post(`/admin/executions/${id}/retry`);
    }

    return (
        <AppShell title="Admin — Antrean runner">
            <Head title="Admin eksekusi — LogicLab" />

            <div className="space-y-8">
                <header className="border-b border-[var(--ll-border)] pb-5">
                    <h1 className="text-[28px] leading-[1.2] font-semibold tracking-tight">
                        Kesehatan antrean & eksekusi
                    </h1>
                    <p className="mt-1 text-[14px] text-[var(--ll-text-secondary)]">
                        Pantau status runner terisolasi, antrean tertunda, dan ulangi job yang gagal
                        karena gangguan infrastruktur.
                    </p>
                </header>

                <dl className="grid grid-cols-2 gap-6 border-b border-[var(--ll-border)] pb-6 sm:grid-cols-4">
                    <div>
                        <dt className="text-[12px] text-[var(--ll-text-secondary)]">Status Judge0</dt>
                        <dd
                            className={`mt-1 text-[16px] font-semibold ${
                                health.judge0Configured
                                    ? 'text-[var(--ll-success)]'
                                    : 'text-[var(--ll-warning)]'
                            }`}
                        >
                            {health.judge0Configured ? 'Terkonfigurasi' : 'Belum diatur'}
                        </dd>
                    </div>
                    <div>
                        <dt className="text-[12px] text-[var(--ll-text-secondary)]">Antre / Jalan</dt>
                        <dd className="mt-1 font-mono text-[22px] font-semibold">
                            {health.queuedOrRunning}
                        </dd>
                    </div>
                    <div>
                        <dt className="text-[12px] text-[var(--ll-text-secondary)]">
                            Gangguan layanan
                        </dt>
                        <dd className="mt-1 font-mono text-[22px] font-semibold">
                            {health.infraFailures}
                        </dd>
                    </div>
                    <div>
                        <dt className="text-[12px] text-[var(--ll-text-secondary)]">Total eksekusi</dt>
                        <dd className="mt-1 font-mono text-[22px] font-semibold">
                            {health.totalExecutions}
                        </dd>
                    </div>
                </dl>

                <div className="overflow-x-auto rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)]">
                    <table className="w-full border-collapse text-left text-[13px]">
                        <thead>
                            <tr className="border-b border-[var(--ll-border)] text-[12px] text-[var(--ll-text-secondary)]">
                                <th className="px-4 py-3">ID</th>
                                <th className="px-4 py-3">Soal & akun</th>
                                <th className="px-4 py-3">Mode</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3">Hasil</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--ll-border)]">
                            {executions.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="px-4 py-8 text-center text-[var(--ll-text-secondary)]"
                                    >
                                        Belum ada riwayat eksekusi.
                                    </td>
                                </tr>
                            ) : (
                                executions.map((row) => {
                                    const meta = formatSubmissionStatus(row.status);
                                    return (
                                        <tr key={row.id}>
                                            <td className="px-4 py-3 font-mono">#{row.id}</td>
                                            <td className="px-4 py-3">
                                                <p className="font-medium">{row.challenge_title}</p>
                                                <p className="text-[12px] text-[var(--ll-text-secondary)]">
                                                    {row.user_email} · {row.created_label}
                                                </p>
                                            </td>
                                            <td className="px-4 py-3">{row.mode}</td>
                                            <td className="px-4 py-3">
                                                <p className="font-medium">{meta.label}</p>
                                                {row.error_message && (
                                                    <p className="max-w-xs truncate text-[11px] text-[var(--ll-text-secondary)]">
                                                        {row.error_message}
                                                    </p>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 font-mono">
                                                {row.passed_count}/{row.total_count}
                                                {row.runtime_ms !== null ? ` · ${row.runtime_ms}ms` : ''}
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                {row.retryable && (
                                                    <button
                                                        type="button"
                                                        onClick={() => retry(row.id)}
                                                        className="rounded-md border border-[var(--ll-outline)] px-3 py-1 text-[12px] font-medium hover:bg-[var(--ll-muted)]"
                                                    >
                                                        Ulangi job
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppShell>
    );
}
