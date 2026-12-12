import { Head, Link } from '@inertiajs/react';

import { AppShell } from '@/layouts/AppShell';
import { formatDifficulty } from '@/types/logiclab';

interface RoadmapChallenge {
    slug: string;
    title: string;
    difficulty: string;
    estimated_minutes: number;
    solved: boolean;
}

interface RoadmapChapter {
    number: number;
    slug: string;
    name: string;
    description: string;
    prerequisites: string[];
    completed_count: number;
    total_count: number;
    next_slug: string | null;
    challenges: RoadmapChallenge[];
}

interface Props {
    chapters: RoadmapChapter[];
}

export default function RoadmapIndex({ chapters }: Props) {
    return (
        <AppShell title="Roadmap">
            <Head title="Roadmap — LogicLab" />

            <div className="space-y-8">
                <header className="border-b border-[var(--ll-border)] pb-5">
                    <h1 className="text-[28px] leading-[1.2] font-semibold tracking-tight">
                        Roadmap belajar
                    </h1>
                    <p className="mt-1 text-[14px] text-[var(--ll-text-secondary)]">
                        Urutan topik dari fondasi logika hingga kasus backend dan debugging. Prasyarat
                        bersifat rekomendasi, bukan kunci keras.
                    </p>
                </header>

                <ol className="divide-y divide-[var(--ll-border)]">
                    {chapters.map((chapter) => (
                        <li key={chapter.slug} className="py-6 first:pt-0">
                            <div className="flex flex-wrap items-baseline justify-between gap-4">
                                <div>
                                    <p className="font-mono text-[12px] text-[var(--ll-text-secondary)]">
                                        {String(chapter.number).padStart(2, '0')}
                                    </p>
                                    <h2 className="mt-0.5 text-[20px] font-semibold tracking-tight">
                                        {chapter.name}
                                    </h2>
                                    <p className="mt-1 max-w-2xl text-[14px] text-[var(--ll-text-secondary)]">
                                        {chapter.description}
                                    </p>
                                    {chapter.prerequisites.length > 0 && (
                                        <p className="mt-2 text-[12px] text-[var(--ll-text-secondary)]">
                                            Disarankan setelah: {chapter.prerequisites.join(', ')}
                                        </p>
                                    )}
                                </div>

                                <div className="flex items-center gap-4">
                                    <span className="font-mono text-[13px] text-[var(--ll-text-secondary)]">
                                        {chapter.completed_count}/{chapter.total_count} selesai
                                    </span>
                                    {chapter.next_slug && (
                                        <Link
                                            href={`/app/challenges/${chapter.next_slug}`}
                                            className="rounded-md bg-[var(--ll-primary)] px-3.5 py-2 text-[13px] font-medium text-white hover:bg-black"
                                        >
                                            Lanjutkan bab
                                        </Link>
                                    )}
                                </div>
                            </div>

                            {chapter.challenges.length > 0 && (
                                <ul className="mt-4 divide-y divide-[var(--ll-border)] rounded-[8px] border border-[var(--ll-border)] bg-[var(--ll-surface)]">
                                    {chapter.challenges.map((ch) => (
                                        <li
                                            key={ch.slug}
                                            className="flex items-center justify-between gap-4 px-4 py-3 text-[14px]"
                                        >
                                            <Link
                                                href={`/app/challenges/${ch.slug}`}
                                                className="font-medium hover:underline"
                                            >
                                                {ch.title}
                                            </Link>
                                            <div className="flex items-center gap-4 text-[12px]">
                                                <span className="text-[var(--ll-text-secondary)]">
                                                    {formatDifficulty(ch.difficulty)} · {ch.estimated_minutes}{' '}
                                                    mnt
                                                </span>
                                                <span
                                                    className={
                                                        ch.solved
                                                            ? 'font-medium text-[var(--ll-success)]'
                                                            : 'text-[var(--ll-text-secondary)]'
                                                    }
                                                >
                                                    {ch.solved ? 'Selesai' : 'Belum'}
                                                </span>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </li>
                    ))}
                </ol>
            </div>
        </AppShell>
    );
}
