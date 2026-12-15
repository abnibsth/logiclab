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

interface RunnerHealth {
    configured: boolean;
    reachable: boolean;
    version: string | null;
    js_language_id: number;
    js_language_name: string | null;
    language_valid: boolean;
    suggested_js_id: number | null;
    message: string;
}

interface Props {
    executions: AdminExecutionRow[];
    runnerHealth: RunnerHealth;
    health: {
        judge0Configured: boolean;
        queuedOrRunning: number;
        infraFailures: number;
        totalExecutions: number;
    };
}

export default function AdminExecutions({ executions, runnerHealth, health }: Props) {
    function retry(id: number) {
        router.post(`/admin/executions/${id}/retry`);
    }

    const runnerReady = runnerHealth.configured && runnerHealth.reachable && runnerHealth.language_valid;
    let runnerStatusLabel = 'Belum diatur';
    if (runnerReady) {
        runnerStatusLabel = 'Terhubung & valid';
    } else if (health.judge0Configured) {
        runnerStatusLabel = 'Terkonfigurasi (offline/mismatch)';
    }

    return (
        <AppShell title="Admin — Antrean runner">
            <Head title="Admin eksekusi — LogicLab" />

            <div className="space-y-6">
                <header className="border-b border-[var(--ll-border)] pb-4">
                    <h1 className="text-[26px] leading-[1.2] font-semibold tracking-tight">
                        Kesehatan antrean & eksekusi
                    </h1>
                    <p className="mt-1 text-[13.5px] text-[var(--ll-text-secondary)]">
                        Pantau konektivitas Judge0, verifikasi runtime JavaScript, dan ulangi job gagal infrastruktur.
                    </p>
                </header>

                {/* Live admin-only Judge0 diagnostics */}
                <section
                    aria-label="Status koneksi Judge0"
                    className="rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)] px-5 py-4 text-[13px]"
                >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="font-semibold text-[var(--ll-text)]">
                            Diagnostik Runner:{' '}
                            <span className={runnerReady ? 'text-[var(--ll-success)]' : 'text-[var(--ll-warning)]'}>
                                {runnerReady ? 'Siap mengeksekusi' : 'Perlu perhatian'}
                            </span>
                        </p>
                        <p className="font-mono text-[12px] text-[var(--ll-text-secondary)]">
                            JS Language ID: {runnerHealth.js_language_id}
                            {runnerHealth.version ? ` · Judge0 ${runnerHealth.version}` : ''}
                        </p>
                    </div>
                    <p className="mt-1 text-[var(--ll-text-secondary)]">{runnerHealth.message}</p>
                </section>

                <dl className="grid grid-cols-2 gap-4 border-b border-[var(--ll-border)] pb-5 sm:grid-cols-4">
                    <div>
                        <dt className="text-[12px] text-[var(--ll-text-secondary)]">Status Judge0</dt>
                        <dd
                            className={`mt-1 text-[15px] font-semibold ${
                                runnerReady ? 'text-[var(--ll-success)]' : 'text-[var(--ll-warning)]'
                            }`}
                        >
                            {runnerStatusLabel}
                        </dd>
                    </div>
                    <div>
                        <dt className="text-[12px] text-[var(--ll-text-secondary)]">Antre / Jalan</dt>
                        <dd className="mt-1 font-mono text-[22px] font-semibold tabular-nums">
                            {health.queuedOrRunning}
                        </dd>
                    </div>
                    <div>
                        <dt className="text-[12px] text-[var(--ll-text-secondary)]">Gangguan layanan</dt>
                        <dd className="mt-1 font-mono text-[22px] font-semibold tabular-nums">
                            {health.infraFailures}
                        </dd>
                    </div>
                    <div>
                        <dt className="text-[12px] text-[var(--ll-text-secondary)]">Total eksekusi</dt>
                        <dd className="mt-1 font-mono text-[22px] font-semibold tabular-nums">
                            {health.totalExecutions}
                        </dd>
                    </div>
                </dl>

                <div className="overflow-x-auto rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)]">
                    <table className="w-full border-collapse text-left text-[13px]">
                        <thead>
                            <tr className="border-b border-[var(--ll-border)] bg-[var(--ll-canvas)]/70 text-[12px] text-[var(--ll-text-secondary)]">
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
                                    <td colSpan={6} className="px-4 py-8 text-center text-[var(--ll-text-secondary)]">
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
                                            <td className="px-4 py-3 font-mono tabular-nums">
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
