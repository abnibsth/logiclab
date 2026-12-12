import { Head, Link, router } from '@inertiajs/react';
import { type FormEvent, useState } from 'react';

import { AppShell } from '@/layouts/AppShell';
import { formatChallengeStatus, formatDifficulty } from '@/types/logiclab';

interface ChallengeItem {
    slug: string;
    title: string;
    topic_slug: string;
    topic_name: string;
    difficulty: string;
    kind: string;
    estimated_minutes: number;
    status: string;
    bookmarked: boolean;
}

interface TopicOption {
    slug: string;
    name: string;
}

interface Props {
    challenges: ChallengeItem[];
    totalCount: number;
    topics: TopicOption[];
    filters: {
        q: string;
        topic: string;
        difficulty: string;
        status: string;
        sort: string;
    };
}

export default function ChallengesIndex({ challenges, totalCount, topics, filters }: Props) {
    const [q, setQ] = useState(filters.q);

    function applyFilter(patch: Partial<typeof filters>) {
        const next = { ...filters, q, ...patch };
        const params: Record<string, string> = {};
        if (next.q.trim()) params.q = next.q.trim();
        if (next.topic) params.topic = next.topic;
        if (next.difficulty) params.difficulty = next.difficulty;
        if (next.status) params.status = next.status;
        if (next.sort && next.sort !== 'recommended') params.sort = next.sort;

        router.get('/app/challenges', params, { preserveState: true, replace: true });
    }

    function handleSearch(event: FormEvent) {
        event.preventDefault();
        applyFilter({ q });
    }

    function clearFilters() {
        setQ('');
        router.get('/app/challenges', {}, { preserveState: true, replace: true });
    }

    const hasActiveFilters = Boolean(
        filters.q || filters.topic || filters.difficulty || filters.status,
    );

    return (
        <AppShell title="Daftar soal">
            <Head title="Daftar soal — LogicLab" />

            <div className="space-y-6">
                <header className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                        <h1 className="text-[28px] leading-[1.2] font-semibold tracking-tight">
                            Daftar soal
                        </h1>
                        <p className="mt-1 text-[14px] text-[var(--ll-text-secondary)]">
                            {totalCount} soal tersedia untuk bahasa JavaScript.
                        </p>
                    </div>
                </header>

                {/* Filter bar */}
                <form
                    onSubmit={handleSearch}
                    className="flex flex-wrap items-center gap-2.5 border-b border-[var(--ll-border)] pb-4"
                >
                    <input
                        type="search"
                        value={q}
                        onChange={(e) => setQ(e.target.value)}
                        placeholder="Cari judul atau topik..."
                        aria-label="Cari soal"
                        className="min-w-[200px] flex-1 rounded-md border border-[var(--ll-outline)] bg-[var(--ll-surface)] px-3 py-2 text-[13px]"
                    />

                    <select
                        aria-label="Filter topik"
                        value={filters.topic}
                        onChange={(e) => applyFilter({ topic: e.target.value })}
                        className="rounded-md border border-[var(--ll-outline)] bg-[var(--ll-surface)] px-3 py-2 text-[13px]"
                    >
                        <option value="">Semua topik</option>
                        {topics.map((topic) => (
                            <option key={topic.slug} value={topic.slug}>
                                {topic.name}
                            </option>
                        ))}
                    </select>

                    <select
                        aria-label="Filter tingkat kesulitan"
                        value={filters.difficulty}
                        onChange={(e) => applyFilter({ difficulty: e.target.value })}
                        className="rounded-md border border-[var(--ll-outline)] bg-[var(--ll-surface)] px-3 py-2 text-[13px]"
                    >
                        <option value="">Semua level</option>
                        <option value="beginner">Dasar</option>
                        <option value="easy">Mudah</option>
                        <option value="medium">Menengah</option>
                        <option value="hard">Sulit</option>
                    </select>

                    <select
                        aria-label="Filter status"
                        value={filters.status}
                        onChange={(e) => applyFilter({ status: e.target.value })}
                        className="rounded-md border border-[var(--ll-outline)] bg-[var(--ll-surface)] px-3 py-2 text-[13px]"
                    >
                        <option value="">Semua status</option>
                        <option value="not_started">Belum dicoba</option>
                        <option value="attempted">Pernah dicoba</option>
                        <option value="solved">Selesai</option>
                        <option value="reviewed">Sudah diulang</option>
                    </select>

                    <select
                        aria-label="Urutkan soal"
                        value={filters.sort}
                        onChange={(e) => applyFilter({ sort: e.target.value })}
                        className="rounded-md border border-[var(--ll-outline)] bg-[var(--ll-surface)] px-3 py-2 text-[13px]"
                    >
                        <option value="recommended">Urutan disarankan</option>
                        <option value="difficulty">Kesulitan</option>
                        <option value="time">Durasi tercepat</option>
                    </select>

                    <button
                        type="submit"
                        className="rounded-md bg-[var(--ll-primary)] px-3.5 py-2 text-[13px] font-medium text-[var(--ll-primary-fg)] hover:bg-black"
                    >
                        Cari
                    </button>

                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={clearFilters}
                            className="text-[13px] text-[var(--ll-text-secondary)] underline underline-offset-4 hover:text-[var(--ll-text)]"
                        >
                            Hapus filter
                        </button>
                    )}
                </form>

                {challenges.length === 0 ? (
                    <div className="rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)] px-6 py-10 text-center">
                        <p className="text-[14px] text-[var(--ll-text-secondary)]">
                            Tidak ada soal yang cocok. Coba ubah filter.
                        </p>
                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={clearFilters}
                                className="mt-4 rounded-md border border-[var(--ll-outline)] px-4 py-2 text-[13px] font-medium hover:bg-[var(--ll-muted)]"
                            >
                                Hapus filter
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="overflow-x-auto rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)]">
                        <table className="w-full border-collapse text-left text-[14px]">
                            <thead>
                                <tr className="border-b border-[var(--ll-border)] text-[12px] font-medium text-[var(--ll-text-secondary)]">
                                    <th className="px-4 py-3">Judul</th>
                                    <th className="hidden px-4 py-3 md:table-cell">Topik</th>
                                    <th className="px-4 py-3">Level</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="hidden px-4 py-3 text-right sm:table-cell">Estimasi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--ll-border)]">
                                {challenges.map((item) => {
                                    const statusColor =
                                        item.status === 'solved' || item.status === 'reviewed'
                                            ? 'text-[var(--ll-success)]'
                                            : item.status === 'attempted'
                                              ? 'text-[var(--ll-warning)]'
                                              : 'text-[var(--ll-text-secondary)]';

                                    return (
                                        <tr
                                            key={item.slug}
                                            className="transition-colors duration-150 hover:bg-[var(--ll-muted)]/50"
                                        >
                                            <td className="px-4 py-3.5">
                                                <Link
                                                    href={`/app/challenges/${item.slug}`}
                                                    className="font-medium text-[var(--ll-text)] hover:underline"
                                                >
                                                    {item.title}
                                                </Link>
                                                <p className="mt-0.5 text-[12px] text-[var(--ll-text-secondary)] md:hidden">
                                                    {item.topic_name} · {item.estimated_minutes} mnt
                                                </p>
                                            </td>
                                            <td className="hidden px-4 py-3.5 text-[13px] text-[var(--ll-text-secondary)] md:table-cell">
                                                {item.topic_name}
                                            </td>
                                            <td className="px-4 py-3.5 text-[13px] text-[var(--ll-text)]">
                                                {formatDifficulty(item.difficulty)}
                                            </td>
                                            <td className={`px-4 py-3.5 text-[13px] font-medium ${statusColor}`}>
                                                {formatChallengeStatus(item.status)}
                                            </td>
                                            <td className="hidden px-4 py-3.5 text-right text-[13px] text-[var(--ll-text-secondary)] sm:table-cell">
                                                {item.estimated_minutes} mnt
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </AppShell>
    );
}
