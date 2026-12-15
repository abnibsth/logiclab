import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';

import { DifficultyIndicator } from '@/components/DifficultyIndicator';
import {
    IconArrowRight,
    IconCheck,
    IconCheckCircle2,
    IconChevronDown,
    IconCircle,
    IconCircleDot,
    IconFileEdit,
} from '@/components/Icons';
import { AppShell } from '@/layouts/AppShell';
import { formatChallengeNumber, formatChallengeStatus } from '@/types/logiclab';

interface RoadmapChallenge {
    number: number;
    slug: string;
    title: string;
    difficulty: string;
    estimated_minutes: number;
    status: string;
    has_draft: boolean;
    solved: boolean;
}

interface RoadmapChapter {
    number: number;
    slug: string;
    name: string;
    description: string;
    prerequisites: string[];
    completed_count: number;
    in_progress_count: number;
    total_count: number;
    next_slug: string | null;
    next_title: string | null;
    next_number: number | null;
    challenges: RoadmapChallenge[];
}

interface Props {
    chapters: RoadmapChapter[];
    currentChapterSlug: string;
    summary: {
        totalChallenges: number;
        completedChallenges: number;
        inProgressChallenges: number;
        completedChapters: number;
        totalChapters: number;
    };
}

export default function RoadmapIndex({ chapters, currentChapterSlug, summary }: Props) {
    const [expanded, setExpanded] = useState<Record<string, boolean>>(() => {
        const init: Record<string, boolean> = {};
        for (const ch of chapters) {
            init[ch.slug] = ch.slug === currentChapterSlug;
        }
        return init;
    });

    const allExpanded = chapters.length > 0 && chapters.every((ch) => Boolean(expanded[ch.slug]));

    function toggleChapter(slug: string) {
        setExpanded((prev) => ({ ...prev, [slug]: !prev[slug] }));
    }

    function toggleAll() {
        const nextVal = !allExpanded;
        const next: Record<string, boolean> = {};
        for (const ch of chapters) {
            next[ch.slug] = nextVal;
        }
        setExpanded(next);
    }

    const overallPercent =
        summary.totalChallenges > 0 ? Math.round((summary.completedChallenges / summary.totalChallenges) * 100) : 0;

    return (
        <AppShell title="Roadmap">
            <Head title="Roadmap — LogicLab" />

            <div className="space-y-6">
                {/* Header & compact curriculum completion */}
                <header className="flex flex-col justify-between gap-4 border-b border-[var(--ll-border)] pb-4 sm:flex-row sm:items-end">
                    <div>
                        <h1 className="text-[26px] leading-[1.2] font-semibold tracking-tight text-[var(--ll-text)]">
                            Roadmap belajar
                        </h1>
                        <p className="mt-1 text-[13.5px] text-[var(--ll-text-secondary)]">
                            Jalur bertahap sesuai urutan kurikulum. Kamu bebas membuka bab mana saja tanpa kunci keras.
                        </p>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="w-56 rounded-[8px] border border-[var(--ll-border)] bg-[var(--ll-surface)] px-3.5 py-2.5">
                            <div className="flex items-baseline justify-between gap-2 text-[12px]">
                                <span className="text-[var(--ll-text-secondary)]">Progres jalur</span>
                                <span className="font-mono font-semibold text-[var(--ll-text)] tabular-nums">
                                    {summary.completedChallenges}/{summary.totalChallenges}
                                </span>
                            </div>
                            <div
                                className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--ll-muted)]"
                                role="progressbar"
                                aria-label="Progres keseluruhan roadmap"
                                aria-valuenow={summary.completedChallenges}
                                aria-valuemin={0}
                                aria-valuemax={summary.totalChallenges}
                            >
                                <div
                                    className="h-full rounded-full bg-[var(--ll-primary)] transition-[width] duration-200"
                                    style={{ width: `${overallPercent}%` }}
                                />
                            </div>
                            <p className="mt-1 text-[11.5px] text-[var(--ll-text-secondary)] tabular-nums">
                                {summary.completedChapters}/{summary.totalChapters} bab selesai
                            </p>
                        </div>
                    </div>
                </header>

                {/* Path controls */}
                <div className="flex items-center justify-between gap-4 text-[12.5px] text-[var(--ll-text-secondary)]">
                    <span>Bab aktif dibuka otomatis · klik header bab untuk melihat seluruh soal di dalamnya.</span>
                    <button
                        type="button"
                        onClick={toggleAll}
                        className="shrink-0 font-medium text-[var(--ll-text)] underline underline-offset-4 hover:text-[var(--ll-text-secondary)]"
                    >
                        {allExpanded ? 'Tutup semua bab' : 'Buka semua bab'}
                    </button>
                </div>

                {/* Compact vertical timeline of collapsible chapters */}
                <ol className="relative space-y-3">
                    {chapters.map((chapter, index) => {
                        const isOpen = Boolean(expanded[chapter.slug]);
                        const isCurrent = chapter.slug === currentChapterSlug;
                        const isCompleted = chapter.total_count > 0 && chapter.completed_count === chapter.total_count;
                        const chapterPercent =
                            chapter.total_count > 0
                                ? Math.round((chapter.completed_count / chapter.total_count) * 100)
                                : 0;
                        const panelId = `roadmap-chapter-${chapter.slug}`;
                        const isLast = index === chapters.length - 1;

                        return (
                            <li key={chapter.slug} className="relative flex gap-4">
                                {/* Timeline rail & monochrome chapter node */}
                                <div className="hidden flex-col items-center pt-4 sm:flex">
                                    <span
                                        aria-hidden="true"
                                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border font-mono text-[11.5px] font-semibold tabular-nums ${
                                            isCompleted
                                                ? 'border-[var(--ll-success)] bg-[var(--ll-success)] text-white'
                                                : isCurrent
                                                  ? 'border-[var(--ll-primary)] bg-[var(--ll-primary)] text-[var(--ll-primary-fg)]'
                                                  : 'border-[var(--ll-border)] bg-[var(--ll-surface)] text-[var(--ll-text-secondary)]'
                                        }`}
                                    >
                                        {isCompleted ? <IconCheck size={13} /> : formatChallengeNumber(chapter.number)}
                                    </span>
                                    {!isLast && (
                                        <span aria-hidden="true" className="mt-1.5 w-px flex-1 bg-[var(--ll-border)]" />
                                    )}
                                </div>

                                {/* Chapter collapsible container */}
                                <div
                                    className={`min-w-0 flex-1 overflow-hidden rounded-[10px] border bg-[var(--ll-surface)] transition-colors duration-150 ${
                                        isCurrent ? 'border-[var(--ll-outline)]' : 'border-[var(--ll-border)]'
                                    }`}
                                >
                                    <div className="flex flex-col justify-between gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:px-5">
                                        <button
                                            type="button"
                                            aria-expanded={isOpen}
                                            aria-controls={panelId}
                                            onClick={() => toggleChapter(chapter.slug)}
                                            className="group flex min-w-0 flex-1 items-start gap-3 text-left"
                                        >
                                            <IconChevronDown
                                                size={16}
                                                className={`mt-1 shrink-0 text-[var(--ll-text-secondary)] transition-transform duration-150 group-hover:text-[var(--ll-text)] ${
                                                    isOpen ? 'rotate-180' : ''
                                                }`}
                                            />
                                            <div className="min-w-0 flex-1">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="font-mono text-[11.5px] text-[var(--ll-text-secondary)] tabular-nums sm:hidden">
                                                        {formatChallengeNumber(chapter.number)}
                                                    </span>
                                                    <h2 className="text-[15.5px] font-semibold tracking-tight text-[var(--ll-text)] group-hover:underline">
                                                        {chapter.name}
                                                    </h2>
                                                    {isCurrent && !isCompleted && (
                                                        <span className="rounded-[5px] bg-[var(--ll-primary)] px-2 py-0.5 text-[11px] font-medium text-[var(--ll-primary-fg)]">
                                                            Bab saat ini
                                                        </span>
                                                    )}
                                                    {isCompleted && (
                                                        <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[var(--ll-success)]">
                                                            <IconCheckCircle2 size={13} />
                                                            <span>Selesai</span>
                                                        </span>
                                                    )}
                                                </div>

                                                <p className="mt-1 text-[13px] text-[var(--ll-text-secondary)]">
                                                    {chapter.description}
                                                </p>

                                                {chapter.prerequisites.length > 0 && (
                                                    <p className="mt-1 text-[12px] text-[var(--ll-text-secondary)]">
                                                        Prasyarat disarankan:{' '}
                                                        <span className="font-medium text-[var(--ll-text)]">
                                                            {chapter.prerequisites.join(', ')}
                                                        </span>
                                                    </p>
                                                )}
                                            </div>
                                        </button>

                                        <div className="flex shrink-0 items-center justify-between gap-4 pl-7 sm:justify-end sm:pl-0">
                                            <div className="w-28">
                                                <div className="flex items-baseline justify-between font-mono text-[12px] text-[var(--ll-text-secondary)] tabular-nums">
                                                    <span>
                                                        {chapter.completed_count}/{chapter.total_count}
                                                    </span>
                                                    <span>{chapterPercent}%</span>
                                                </div>
                                                <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-[var(--ll-muted)]">
                                                    <div
                                                        className="h-full rounded-full bg-[var(--ll-primary)]"
                                                        style={{ width: `${chapterPercent}%` }}
                                                    />
                                                </div>
                                            </div>

                                            {chapter.next_slug ? (
                                                <Link
                                                    href={`/app/challenges/${chapter.next_slug}`}
                                                    title={
                                                        chapter.next_title
                                                            ? `Lanjut ke ${chapter.next_title}`
                                                            : 'Lanjutkan bab'
                                                    }
                                                    className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[6px] px-3 text-[12.5px] font-medium transition-colors duration-150 ${
                                                        isCurrent
                                                            ? 'bg-[var(--ll-primary)] text-[var(--ll-primary-fg)] hover:bg-black'
                                                            : 'border border-[var(--ll-border)] bg-[var(--ll-surface)] text-[var(--ll-text)] hover:border-[var(--ll-outline)] hover:bg-[var(--ll-muted)]'
                                                    }`}
                                                >
                                                    <span>{chapter.completed_count > 0 ? 'Lanjutkan' : 'Mulai'}</span>
                                                    <IconArrowRight size={13} />
                                                </Link>
                                            ) : (
                                                <Link
                                                    href={`/app/challenges?topic=${chapter.slug}`}
                                                    className="inline-flex h-8 shrink-0 items-center rounded-[6px] border border-[var(--ll-border)] px-3 text-[12.5px] font-medium text-[var(--ll-text-secondary)] hover:border-[var(--ll-outline)] hover:text-[var(--ll-text)]"
                                                >
                                                    Tinjau
                                                </Link>
                                            )}
                                        </div>
                                    </div>

                                    {/* Collapsible ordered challenges list */}
                                    {isOpen && (
                                        <div id={panelId} className="border-t border-[var(--ll-border)]">
                                            {chapter.next_slug && chapter.next_title && (
                                                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--ll-border)] bg-[var(--ll-canvas)]/70 px-4 py-2 text-[12px] sm:px-5">
                                                    <span className="text-[var(--ll-text-secondary)]">
                                                        Disarankan berikutnya:{' '}
                                                        <span className="font-mono text-[var(--ll-text)]">
                                                            #{formatChallengeNumber(chapter.next_number ?? 0)}
                                                        </span>{' '}
                                                        <span className="font-medium text-[var(--ll-text)]">
                                                            {chapter.next_title}
                                                        </span>
                                                    </span>
                                                    <Link
                                                        href={`/app/challenges/${chapter.next_slug}`}
                                                        className="font-medium text-[var(--ll-text)] underline underline-offset-4 hover:text-[var(--ll-text-secondary)]"
                                                    >
                                                        Buka workspace
                                                    </Link>
                                                </div>
                                            )}

                                            <ul className="divide-y divide-[var(--ll-border)]">
                                                {chapter.challenges.map((ch) => {
                                                    const isDone = ch.status === 'solved' || ch.status === 'reviewed';
                                                    const isInProgress = ch.status === 'in_progress';
                                                    const isNextRecommended = ch.slug === chapter.next_slug;

                                                    const StatusIcon = isDone
                                                        ? IconCheckCircle2
                                                        : isInProgress
                                                          ? IconCircleDot
                                                          : IconCircle;

                                                    const statusTone = isDone
                                                        ? 'text-[var(--ll-success)]'
                                                        : isInProgress
                                                          ? 'text-[var(--ll-warning)]'
                                                          : 'text-[var(--ll-text-secondary)]';

                                                    return (
                                                        <li key={ch.slug}>
                                                            <Link
                                                                href={`/app/challenges/${ch.slug}`}
                                                                className={`flex items-center justify-between gap-4 px-4 py-2.5 text-[13.5px] transition-colors duration-100 hover:bg-[var(--ll-muted)]/60 sm:px-5 ${
                                                                    isNextRecommended ? 'bg-[var(--ll-muted)]/35' : ''
                                                                }`}
                                                            >
                                                                <div className="flex min-w-0 items-center gap-3">
                                                                    <span
                                                                        className={`shrink-0 ${statusTone}`}
                                                                        title={formatChallengeStatus(ch.status)}
                                                                    >
                                                                        <StatusIcon size={15} />
                                                                    </span>
                                                                    <span className="shrink-0 font-mono text-[12px] text-[var(--ll-text-secondary)] tabular-nums">
                                                                        {formatChallengeNumber(ch.number)}
                                                                    </span>
                                                                    <span className="truncate font-medium text-[var(--ll-text)]">
                                                                        {ch.title}
                                                                    </span>
                                                                    {ch.has_draft && !isDone && (
                                                                        <span className="inline-flex shrink-0 items-center gap-1 rounded-[5px] border border-[var(--ll-border)] bg-[var(--ll-muted)] px-1.5 py-0.5 text-[11px] text-[var(--ll-text-secondary)]">
                                                                            <IconFileEdit size={11} />
                                                                            <span>Draft</span>
                                                                        </span>
                                                                    )}
                                                                </div>

                                                                <div className="flex shrink-0 items-center gap-4">
                                                                    <span className="hidden sm:inline-flex">
                                                                        <DifficultyIndicator
                                                                            difficulty={ch.difficulty}
                                                                        />
                                                                    </span>
                                                                    <span className="w-14 text-right font-mono text-[12px] text-[var(--ll-text-secondary)] tabular-nums">
                                                                        {ch.estimated_minutes} mnt
                                                                    </span>
                                                                </div>
                                                            </Link>
                                                        </li>
                                                    );
                                                })}
                                            </ul>
                                        </div>
                                    )}
                                </div>
                            </li>
                        );
                    })}
                </ol>
            </div>
        </AppShell>
    );
}
