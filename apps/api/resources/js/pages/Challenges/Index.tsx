import { Head, Link, router } from '@inertiajs/react';
import { type FormEvent, type KeyboardEvent, type MouseEvent, useEffect, useRef, useState } from 'react';

import { CustomSelect, type SelectOption } from '@/components/CustomSelect';
import { DifficultyIndicator } from '@/components/DifficultyIndicator';
import {
    IconAlertCircle,
    IconBookmark,
    IconCheckCircle2,
    IconChevronLeft,
    IconChevronRight,
    IconCircle,
    IconCircleDot,
    IconFileEdit,
    IconSearch,
    IconX,
} from '@/components/Icons';
import { AppShell } from '@/layouts/AppShell';
import { formatChallengeNumber, formatChallengeStatus, formatDifficulty } from '@/types/logiclab';

interface ChallengeItem {
    number: number;
    slug: string;
    title: string;
    topic_slug: string;
    topic_name: string;
    topic_order: number;
    topic_prerequisites: string[];
    difficulty: string;
    kind: string;
    estimated_minutes: number;
    status: string;
    has_draft: boolean;
    draft_updated_label: string | null;
    independent_solve: boolean;
    bookmarked: boolean;
}

interface TopicOption {
    slug: string;
    name: string;
    display_order: number;
    prerequisites: string[];
}

interface TabCounts {
    all: number;
    notStarted: number;
    inProgress: number;
    completed: number;
}

interface ProgressSummary {
    totalPublished: number;
    completedCount: number;
    independentCount: number;
    inProgressCount: number;
    notStartedCount: number;
}

interface PaginationMeta {
    currentPage: number;
    totalPages: number;
    perPage: number;
    totalFiltered: number;
    from: number;
    to: number;
}

interface FiltersState {
    q: string;
    topic: string;
    difficulty: string;
    status: string;
    sort: string;
    page: number;
}

interface Props {
    challenges: ChallengeItem[];
    totalCount: number;
    topics: TopicOption[];
    tabCounts: TabCounts;
    progressSummary: ProgressSummary;
    pagination: PaginationMeta;
    filters: FiltersState;
}

const DIFFICULTY_OPTIONS: SelectOption[] = [
    { value: '', label: 'Semua level' },
    { value: 'beginner', label: 'Dasar' },
    { value: 'easy', label: 'Mudah' },
    { value: 'medium', label: 'Menengah' },
    { value: 'hard', label: 'Sulit' },
];

const SORT_OPTIONS: SelectOption[] = [
    { value: 'recommended', label: 'Urutan kurikulum' },
    { value: 'difficulty', label: 'Tingkat kesulitan' },
    { value: 'time', label: 'Durasi tercepat' },
    { value: 'status', label: 'Prioritas status' },
];

export default function ChallengesIndex({
    challenges,
    topics,
    tabCounts,
    progressSummary,
    pagination,
    filters,
}: Props) {
    const [q, setQ] = useState(filters.q);
    const [isLoading, setIsLoading] = useState(false);
    const [loadError, setLoadError] = useState<string | null>(null);
    const isInitialMount = useRef(true);
    const latestFiltersRef = useRef(filters);
    latestFiltersRef.current = filters;

    useEffect(() => {
        setQ(filters.q);
    }, [filters.q]);

    function buildParams(next: {
        q: string;
        topic: string;
        difficulty: string;
        status: string;
        sort: string;
        page: number;
    }) {
        const params: Record<string, string> = {};
        if (next.q.trim()) params.q = next.q.trim();
        if (next.topic) params.topic = next.topic;
        if (next.difficulty) params.difficulty = next.difficulty;
        if (next.status) params.status = next.status;
        if (next.sort && next.sort !== 'recommended') params.sort = next.sort;
        if (next.page > 1) params.page = String(next.page);
        return params;
    }

    function navigateWithFilters(patch: Partial<FiltersState>, options?: { resetPage?: boolean }) {
        const current = latestFiltersRef.current;
        const resetPage = options?.resetPage ?? true;
        const next = {
            q: patch.q !== undefined ? patch.q : q,
            topic: patch.topic !== undefined ? patch.topic : current.topic,
            difficulty: patch.difficulty !== undefined ? patch.difficulty : current.difficulty,
            status: patch.status !== undefined ? patch.status : current.status,
            sort: patch.sort !== undefined ? patch.sort : current.sort,
            page: patch.page !== undefined ? patch.page : resetPage ? 1 : current.page,
        };

        setLoadError(null);
        router.get('/app/challenges', buildParams(next), {
            preserveState: true,
            preserveScroll: !resetPage,
            replace: resetPage,
            onStart: () => setIsLoading(true),
            onFinish: () => setIsLoading(false),
            onError: () => setLoadError('Gagal memuat daftar soal. Silakan coba lagi.'),
        });
    }

    useEffect(() => {
        if (isInitialMount.current) {
            isInitialMount.current = false;
            return;
        }
        const current = latestFiltersRef.current;
        if (q.trim() === current.q.trim()) {
            return;
        }
        const timer = window.setTimeout(() => {
            const params: Record<string, string> = {};
            if (q.trim()) params.q = q.trim();
            if (current.topic) params.topic = current.topic;
            if (current.difficulty) params.difficulty = current.difficulty;
            if (current.status) params.status = current.status;
            if (current.sort && current.sort !== 'recommended') params.sort = current.sort;

            setLoadError(null);
            router.get('/app/challenges', params, {
                preserveState: true,
                preserveScroll: false,
                replace: true,
                onStart: () => setIsLoading(true),
                onFinish: () => setIsLoading(false),
                onError: () => setLoadError('Gagal memuat daftar soal. Silakan coba lagi.'),
            });
        }, 300);

        return () => window.clearTimeout(timer);
    }, [q]);

    function handleSearchSubmit(event: FormEvent) {
        event.preventDefault();
        navigateWithFilters({ q }, { resetPage: true });
    }

    function handleSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
        if (event.key === 'Escape' && q) {
            event.preventDefault();
            setQ('');
            navigateWithFilters({ q: '' }, { resetPage: true });
        }
    }

    function clearFilters() {
        setQ('');
        setLoadError(null);
        router.get(
            '/app/challenges',
            {},
            {
                preserveState: true,
                replace: true,
                onStart: () => setIsLoading(true),
                onFinish: () => setIsLoading(false),
                onError: () => setLoadError('Gagal mengatur ulang filter. Silakan coba lagi.'),
            },
        );
    }

    function handleRowClick(event: MouseEvent<HTMLTableRowElement>, slug: string) {
        const target = event.target as HTMLElement | null;
        if (target?.closest('a, button')) {
            return;
        }
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
            return;
        }
        const selection = window.getSelection();
        if (selection && selection.toString().length > 0) {
            return;
        }
        router.visit(`/app/challenges/${slug}`);
    }

    function toggleSortColumn(sortKey: 'recommended' | 'difficulty' | 'time') {
        const nextSort = filters.sort === sortKey ? 'recommended' : sortKey;
        navigateWithFilters({ sort: nextSort }, { resetPage: true });
    }

    const topicOptions: SelectOption[] = [
        { value: '', label: 'Semua topik' },
        ...topics.map((topic) => ({
            value: topic.slug,
            label: `${topic.display_order}. ${topic.name}`,
            meta: topic.prerequisites.length > 0 ? `Prasyarat: ${topic.prerequisites.join(', ')}` : 'Tanpa prasyarat',
        })),
    ];

    const selectedTopic = topics.find((t) => t.slug === filters.topic);

    const activeStatusTab = filters.status === 'solved' || filters.status === 'reviewed' ? 'completed' : filters.status;

    const statusTabs = [
        { value: '', label: 'Semua', count: tabCounts.all },
        { value: 'not_started', label: 'Belum dicoba', count: tabCounts.notStarted },
        { value: 'in_progress', label: 'Sedang dikerjakan', count: tabCounts.inProgress },
        { value: 'completed', label: 'Selesai', count: tabCounts.completed },
    ];

    const hasActiveFilters = Boolean(
        filters.q ||
        filters.topic ||
        filters.difficulty ||
        filters.status ||
        (filters.sort && filters.sort !== 'recommended'),
    );

    const completionPercent =
        progressSummary.totalPublished > 0
            ? Math.round((progressSummary.completedCount / progressSummary.totalPublished) * 100)
            : 0;

    const pageNumbers = Array.from({ length: pagination.totalPages }, (_, i) => i + 1);

    return (
        <AppShell title="Daftar soal">
            <Head title="Daftar soal — LogicLab" />

            <div className="space-y-5">
                {/* Header & compact real curriculum progress */}
                <header className="flex flex-col justify-between gap-4 border-b border-[var(--ll-border)] pb-4 sm:flex-row sm:items-end">
                    <div>
                        <h1 className="text-[26px] leading-[1.2] font-semibold tracking-tight text-[var(--ll-text)]">
                            Daftar soal
                        </h1>
                        <p className="mt-1 text-[13.5px] text-[var(--ll-text-secondary)]">
                            Disusun sesuai urutan prasyarat kurikulum JavaScript.
                        </p>
                    </div>

                    <div className="w-full rounded-[8px] border border-[var(--ll-border)] bg-[var(--ll-surface)] px-4 py-2.5 sm:w-72">
                        <div className="flex items-baseline justify-between gap-2">
                            <span className="text-[12px] font-medium text-[var(--ll-text-secondary)]">
                                Progres kurikulum
                            </span>
                            <span className="font-mono text-[13px] font-semibold text-[var(--ll-text)] tabular-nums">
                                {progressSummary.completedCount}/{progressSummary.totalPublished}
                            </span>
                        </div>
                        <div
                            className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--ll-muted)]"
                            role="progressbar"
                            aria-label="Progres penyelesaian seluruh soal"
                            aria-valuenow={progressSummary.completedCount}
                            aria-valuemin={0}
                            aria-valuemax={progressSummary.totalPublished}
                        >
                            <div
                                className="h-full rounded-full bg-[var(--ll-primary)] transition-[width] duration-200"
                                style={{ width: `${completionPercent}%` }}
                            />
                        </div>
                        <p className="mt-1.5 text-[11.5px] text-[var(--ll-text-secondary)] tabular-nums">
                            {progressSummary.independentCount} mandiri · {progressSummary.inProgressCount} berjalan
                        </p>
                    </div>
                </header>

                {/* Status tabs */}
                <div className="border-b border-[var(--ll-border)]">
                    <div
                        role="tablist"
                        aria-label="Filter status pengerjaan soal"
                        className="-mb-px flex items-center gap-1 overflow-x-auto"
                    >
                        {statusTabs.map((tab) => {
                            const selected = activeStatusTab === tab.value;
                            return (
                                <button
                                    key={tab.value || 'all'}
                                    type="button"
                                    role="tab"
                                    aria-selected={selected}
                                    onClick={() => navigateWithFilters({ status: tab.value }, { resetPage: true })}
                                    className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-3 py-2 text-[13.5px] transition-colors duration-150 ${
                                        selected
                                            ? 'border-[var(--ll-primary)] font-medium text-[var(--ll-text)]'
                                            : 'border-transparent text-[var(--ll-text-secondary)] hover:border-[var(--ll-border)] hover:text-[var(--ll-text)]'
                                    }`}
                                >
                                    <span>{tab.label}</span>
                                    <span
                                        className={`rounded-[5px] px-1.5 py-0.5 font-mono text-[11px] tabular-nums ${
                                            selected
                                                ? 'bg-[var(--ll-primary)] text-[var(--ll-primary-fg)]'
                                                : 'bg-[var(--ll-muted)] text-[var(--ll-text-secondary)]'
                                        }`}
                                    >
                                        {tab.count}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Search & accessible select filters */}
                <form
                    onSubmit={handleSearchSubmit}
                    className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"
                >
                    <div className="relative flex-1 lg:max-w-md">
                        <IconSearch
                            size={15}
                            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[var(--ll-text-secondary)]"
                        />
                        <input
                            type="text"
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                            onKeyDown={handleSearchKeyDown}
                            placeholder="Cari judul, topik, atau nomor soal..."
                            aria-label="Cari soal"
                            className="h-9 w-full rounded-[6px] border border-[var(--ll-border)] bg-[var(--ll-surface)] pr-8 pl-9 text-[13px] text-[var(--ll-text)] placeholder:text-[var(--ll-text-secondary)] transition-colors duration-150 hover:border-[var(--ll-outline)] focus:border-[var(--ll-outline)]"
                        />
                        {q && (
                            <button
                                type="button"
                                onClick={() => {
                                    setQ('');
                                    navigateWithFilters({ q: '' }, { resetPage: true });
                                }}
                                aria-label="Bersihkan pencarian"
                                className="absolute top-1/2 right-2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded text-[var(--ll-text-secondary)] hover:bg-[var(--ll-muted)] hover:text-[var(--ll-text)]"
                            >
                                <IconX size={13} />
                            </button>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <CustomSelect
                            label="Filter topik"
                            value={filters.topic}
                            options={topicOptions}
                            onChange={(topic) => navigateWithFilters({ topic }, { resetPage: true })}
                            className="w-full sm:w-52"
                        />

                        <CustomSelect
                            label="Filter tingkat kesulitan"
                            value={filters.difficulty}
                            options={DIFFICULTY_OPTIONS}
                            onChange={(difficulty) => navigateWithFilters({ difficulty }, { resetPage: true })}
                            className="w-[calc(50%-0.25rem)] sm:w-36"
                        />

                        <CustomSelect
                            label="Urutkan soal"
                            value={filters.sort}
                            options={SORT_OPTIONS}
                            onChange={(sort) => navigateWithFilters({ sort }, { resetPage: true })}
                            className="w-[calc(50%-0.25rem)] sm:w-44"
                        />

                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={clearFilters}
                                className="inline-flex h-9 items-center gap-1 rounded-[6px] px-2.5 text-[12.5px] font-medium text-[var(--ll-text-secondary)] transition-colors duration-150 hover:bg-[var(--ll-muted)] hover:text-[var(--ll-text)]"
                            >
                                <IconX size={13} />
                                <span>Reset</span>
                            </button>
                        )}
                    </div>
                </form>

                {/* Active topic prerequisite context */}
                {selectedTopic && selectedTopic.prerequisites.length > 0 && (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-[8px] border border-[var(--ll-border)] bg-[var(--ll-muted)]/60 px-4 py-2.5 text-[12.5px] text-[var(--ll-text-secondary)]">
                        <p>
                            Topik <span className="font-medium text-[var(--ll-text)]">{selectedTopic.name}</span>{' '}
                            disarankan setelah menyelesaikan prasyarat:{' '}
                            <span className="font-medium text-[var(--ll-text)]">
                                {selectedTopic.prerequisites.join(', ')}
                            </span>
                            .
                        </p>
                        <Link
                            href="/app/roadmap"
                            className="shrink-0 font-medium text-[var(--ll-text)] underline underline-offset-4 hover:text-[var(--ll-text-secondary)]"
                        >
                            Lihat roadmap
                        </Link>
                    </div>
                )}

                {/* Error banner */}
                {loadError && (
                    <div
                        role="alert"
                        className="flex items-center justify-between gap-4 rounded-[8px] border border-[var(--ll-error)]/30 bg-[var(--ll-surface)] px-4 py-3 text-[13px]"
                    >
                        <div className="flex items-center gap-2 text-[var(--ll-error)]">
                            <IconAlertCircle size={15} />
                            <span>{loadError}</span>
                        </div>
                        <button
                            type="button"
                            onClick={() => navigateWithFilters({}, { resetPage: false })}
                            className="rounded-[6px] border border-[var(--ll-border)] px-3 py-1 text-[12px] font-medium text-[var(--ll-text)] hover:bg-[var(--ll-muted)]"
                        >
                            Coba lagi
                        </button>
                    </div>
                )}

                {/* Main challenge table with sticky headers or empty state */}
                {challenges.length === 0 ? (
                    <div className="rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)] px-6 py-10 text-center">
                        <span className="mx-auto flex h-9 w-9 items-center justify-center rounded-[8px] bg-[var(--ll-muted)] text-[var(--ll-text-secondary)]">
                            <IconSearch size={17} />
                        </span>
                        <p className="mt-3 text-[14.5px] font-medium text-[var(--ll-text)]">
                            {activeStatusTab === 'completed' && !filters.q && !filters.topic && !filters.difficulty
                                ? 'Belum ada soal yang selesai dikerjakan.'
                                : activeStatusTab === 'in_progress' &&
                                    !filters.q &&
                                    !filters.topic &&
                                    !filters.difficulty
                                  ? 'Belum ada soal yang sedang dikerjakan.'
                                  : 'Tidak ada soal yang cocok dengan filter saat ini.'}
                        </p>
                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={clearFilters}
                                className="mt-4 inline-flex h-9 items-center rounded-[6px] border border-[var(--ll-outline)] bg-[var(--ll-surface)] px-4 text-[13px] font-medium text-[var(--ll-text)] transition-colors duration-150 hover:bg-[var(--ll-muted)]"
                            >
                                Hapus semua filter
                            </button>
                        )}
                    </div>
                ) : (
                    <div
                        aria-busy={isLoading}
                        className="overflow-hidden rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)]"
                    >
                        {isLoading && (
                            <div aria-hidden="true" className="h-0.5 w-full animate-pulse bg-[var(--ll-primary)]" />
                        )}

                        <div className="max-h-[calc(100vh-19rem)] min-h-[260px] overflow-auto">
                            <table className="w-full border-collapse text-left">
                                <thead>
                                    <tr className="text-[12px] font-medium text-[var(--ll-text-secondary)]">
                                        <th className="sticky top-0 z-10 w-[156px] bg-[var(--ll-canvas)] py-3 pr-3 pl-4 shadow-[inset_0_-1px_0_var(--ll-border)]">
                                            Status
                                        </th>
                                        <th className="sticky top-0 z-10 w-[56px] bg-[var(--ll-canvas)] px-2 py-3 font-mono shadow-[inset_0_-1px_0_var(--ll-border)]">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    navigateWithFilters({ sort: 'recommended' }, { resetPage: true })
                                                }
                                                aria-label="Urutkan berdasarkan urutan kurikulum"
                                                className={`inline-flex items-center gap-1 hover:text-[var(--ll-text)] ${
                                                    filters.sort === 'recommended'
                                                        ? 'font-semibold text-[var(--ll-text)]'
                                                        : ''
                                                }`}
                                            >
                                                #
                                            </button>
                                        </th>
                                        <th className="sticky top-0 z-10 bg-[var(--ll-canvas)] px-3 py-3 shadow-[inset_0_-1px_0_var(--ll-border)]">
                                            Judul soal
                                        </th>
                                        <th className="sticky top-0 z-10 hidden bg-[var(--ll-canvas)] px-3 py-3 shadow-[inset_0_-1px_0_var(--ll-border)] md:table-cell">
                                            Topik
                                        </th>
                                        <th className="sticky top-0 z-10 hidden w-[124px] bg-[var(--ll-canvas)] px-3 py-3 shadow-[inset_0_-1px_0_var(--ll-border)] sm:table-cell">
                                            <button
                                                type="button"
                                                onClick={() => toggleSortColumn('difficulty')}
                                                aria-label="Urutkan berdasarkan tingkat kesulitan"
                                                className={`inline-flex items-center gap-1 hover:text-[var(--ll-text)] ${
                                                    filters.sort === 'difficulty'
                                                        ? 'font-semibold text-[var(--ll-text)]'
                                                        : ''
                                                }`}
                                            >
                                                <span>Level</span>
                                                {filters.sort === 'difficulty' && <span aria-hidden="true">↑</span>}
                                            </button>
                                        </th>
                                        <th className="sticky top-0 z-10 hidden w-[108px] bg-[var(--ll-canvas)] py-3 pr-4 pl-3 text-right shadow-[inset_0_-1px_0_var(--ll-border)] sm:table-cell">
                                            <button
                                                type="button"
                                                onClick={() => toggleSortColumn('time')}
                                                aria-label="Urutkan berdasarkan estimasi waktu"
                                                className={`inline-flex items-center gap-1 hover:text-[var(--ll-text)] ${
                                                    filters.sort === 'time' ? 'font-semibold text-[var(--ll-text)]' : ''
                                                }`}
                                            >
                                                <span>Estimasi</span>
                                                {filters.sort === 'time' && <span aria-hidden="true">↑</span>}
                                            </button>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody
                                    className={`divide-y divide-[var(--ll-border)] transition-opacity duration-150 ${
                                        isLoading ? 'opacity-60' : 'opacity-100'
                                    }`}
                                >
                                    {challenges.map((item) => {
                                        const isCompleted = item.status === 'solved' || item.status === 'reviewed';
                                        const isInProgress = item.status === 'in_progress';

                                        const statusTone = isCompleted
                                            ? 'text-[var(--ll-success)]'
                                            : isInProgress
                                              ? 'text-[var(--ll-warning)]'
                                              : 'text-[var(--ll-text-secondary)]';

                                        const StatusIcon = isCompleted
                                            ? IconCheckCircle2
                                            : isInProgress
                                              ? IconCircleDot
                                              : IconCircle;

                                        return (
                                            <tr
                                                key={item.slug}
                                                onClick={(event) => handleRowClick(event, item.slug)}
                                                className="group cursor-pointer transition-colors duration-100 hover:bg-[var(--ll-muted)]/60 focus-within:bg-[var(--ll-muted)]/75"
                                            >
                                                <td className="py-3 pr-3 pl-4 align-middle">
                                                    <span
                                                        className={`inline-flex items-center gap-2 text-[12.5px] font-medium ${statusTone}`}
                                                    >
                                                        <StatusIcon size={15} />
                                                        <span className="whitespace-nowrap">
                                                            {formatChallengeStatus(item.status)}
                                                        </span>
                                                    </span>
                                                </td>

                                                <td className="px-2 py-3 align-middle font-mono text-[12.5px] text-[var(--ll-text-secondary)] tabular-nums">
                                                    {formatChallengeNumber(item.number)}
                                                </td>

                                                <td className="px-3 py-3 align-middle">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <Link
                                                            href={`/app/challenges/${item.slug}`}
                                                            className="text-[14px] font-medium text-[var(--ll-text)] group-hover:underline"
                                                        >
                                                            {item.title}
                                                        </Link>

                                                        {item.has_draft && !isCompleted && (
                                                            <span
                                                                title={
                                                                    item.draft_updated_label
                                                                        ? `Draft terakhir diperbarui ${item.draft_updated_label}`
                                                                        : 'Memiliki draft tersimpan'
                                                                }
                                                                className="inline-flex items-center gap-1 rounded-[5px] border border-[var(--ll-border)] bg-[var(--ll-muted)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--ll-text-secondary)]"
                                                            >
                                                                <IconFileEdit size={11} />
                                                                <span>Draft</span>
                                                            </span>
                                                        )}

                                                        {item.bookmarked && (
                                                            <span
                                                                title="Ditandai di catatan"
                                                                className="inline-flex items-center text-[var(--ll-text-secondary)]"
                                                            >
                                                                <IconBookmark size={13} />
                                                                <span className="sr-only">Ditandai</span>
                                                            </span>
                                                        )}
                                                    </div>

                                                    <p className="mt-1 text-[12px] text-[var(--ll-text-secondary)] md:hidden">
                                                        {item.topic_name}
                                                        <span className="sm:hidden">
                                                            {' · '}
                                                            {formatDifficulty(item.difficulty)} · ~
                                                            {item.estimated_minutes} mnt
                                                        </span>
                                                    </p>
                                                </td>

                                                <td className="hidden px-3 py-3 align-middle md:table-cell">
                                                    <span className="block text-[13px] text-[var(--ll-text-secondary)]">
                                                        {item.topic_name}
                                                    </span>
                                                    {item.topic_prerequisites.length > 0 && (
                                                        <span className="mt-0.5 block text-[11.5px] text-[var(--ll-text-secondary)]/80">
                                                            Prasyarat: {item.topic_prerequisites.join(', ')}
                                                        </span>
                                                    )}
                                                </td>

                                                <td className="hidden px-3 py-3 align-middle sm:table-cell">
                                                    <DifficultyIndicator difficulty={item.difficulty} />
                                                </td>

                                                <td className="hidden py-3 pr-4 pl-3 text-right align-middle font-mono text-[12.5px] text-[var(--ll-text-secondary)] tabular-nums sm:table-cell">
                                                    {item.estimated_minutes} mnt
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination footer */}
                        <div className="flex flex-col items-center justify-between gap-3 border-t border-[var(--ll-border)] bg-[var(--ll-canvas)]/40 px-4 py-3 sm:flex-row">
                            <p className="text-[12.5px] text-[var(--ll-text-secondary)] tabular-nums">
                                Menampilkan{' '}
                                <span className="font-medium text-[var(--ll-text)]">
                                    {pagination.from}–{pagination.to}
                                </span>{' '}
                                dari{' '}
                                <span className="font-medium text-[var(--ll-text)]">{pagination.totalFiltered}</span>{' '}
                                soal
                            </p>

                            {pagination.totalPages > 1 && (
                                <nav aria-label="Navigasi halaman daftar soal" className="flex items-center gap-1">
                                    <button
                                        type="button"
                                        disabled={pagination.currentPage <= 1 || isLoading}
                                        onClick={() =>
                                            navigateWithFilters(
                                                { page: pagination.currentPage - 1 },
                                                { resetPage: false },
                                            )
                                        }
                                        className="inline-flex h-8 items-center gap-1 rounded-[6px] border border-[var(--ll-border)] bg-[var(--ll-surface)] px-2.5 text-[12.5px] font-medium text-[var(--ll-text)] transition-colors duration-150 hover:border-[var(--ll-outline)] hover:bg-[var(--ll-muted)] disabled:cursor-not-allowed disabled:opacity-40"
                                    >
                                        <IconChevronLeft size={14} />
                                        <span className="hidden sm:inline">Sebelumnya</span>
                                    </button>

                                    <div className="flex items-center gap-1 px-1">
                                        {pageNumbers.map((pageNum) => {
                                            const active = pageNum === pagination.currentPage;
                                            return (
                                                <button
                                                    key={pageNum}
                                                    type="button"
                                                    disabled={isLoading}
                                                    aria-current={active ? 'page' : undefined}
                                                    onClick={() =>
                                                        navigateWithFilters({ page: pageNum }, { resetPage: false })
                                                    }
                                                    className={`inline-flex h-8 min-w-8 items-center justify-center rounded-[6px] px-2 font-mono text-[12.5px] tabular-nums transition-colors duration-150 ${
                                                        active
                                                            ? 'bg-[var(--ll-primary)] font-medium text-[var(--ll-primary-fg)]'
                                                            : 'border border-transparent text-[var(--ll-text-secondary)] hover:border-[var(--ll-border)] hover:bg-[var(--ll-surface)] hover:text-[var(--ll-text)]'
                                                    }`}
                                                >
                                                    {pageNum}
                                                </button>
                                            );
                                        })}
                                    </div>

                                    <button
                                        type="button"
                                        disabled={pagination.currentPage >= pagination.totalPages || isLoading}
                                        onClick={() =>
                                            navigateWithFilters(
                                                { page: pagination.currentPage + 1 },
                                                { resetPage: false },
                                            )
                                        }
                                        className="inline-flex h-8 items-center gap-1 rounded-[6px] border border-[var(--ll-border)] bg-[var(--ll-surface)] px-2.5 text-[12.5px] font-medium text-[var(--ll-text)] transition-colors duration-150 hover:border-[var(--ll-outline)] hover:bg-[var(--ll-muted)] disabled:cursor-not-allowed disabled:opacity-40"
                                    >
                                        <span className="hidden sm:inline">Berikutnya</span>
                                        <IconChevronRight size={14} />
                                    </button>
                                </nav>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </AppShell>
    );
}
