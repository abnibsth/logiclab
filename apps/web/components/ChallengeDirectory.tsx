"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { IconArrowRight, IconSearch, IconX } from "@/components/Icons";
import {
  PUBLIC_CHALLENGES,
  PUBLIC_TOPICS,
  formatChallengeNumber,
  formatDifficulty,
  formatKind,
  getTopicBySlug,
  type ChallengeDifficulty,
  type ChallengeKind,
} from "@/lib/challenges";
import { appPath } from "@/lib/config";

const DIFFICULTY_OPTIONS: { value: "all" | ChallengeDifficulty; label: string }[] = [
  { value: "all", label: "Semua level" },
  { value: "beginner", label: "Dasar" },
  { value: "easy", label: "Mudah" },
  { value: "medium", label: "Menengah" },
];

const KIND_OPTIONS: { value: "all" | ChallengeKind; label: string }[] = [
  { value: "all", label: "Semua jenis" },
  { value: "algorithm", label: "Algoritma" },
  { value: "business", label: "Logika Bisnis" },
  { value: "debugging", label: "Debugging" },
];

function parseInitialTopic(param: string | null): string {
  if (!param) return "all";
  return PUBLIC_TOPICS.some((t) => t.slug === param) ? param : "all";
}

function parseInitialKind(param: string | null): "all" | ChallengeKind {
  if (param === "algorithm" || param === "business" || param === "debugging") {
    return param;
  }
  return "all";
}

function parseInitialDifficulty(
  param: string | null,
): "all" | ChallengeDifficulty {
  if (param === "beginner" || param === "easy" || param === "medium") {
    return param;
  }
  return "all";
}

interface InitialFilters {
  query: string;
  topic: string;
  difficulty: "all" | ChallengeDifficulty;
  kind: "all" | ChallengeKind;
}

export function ChallengeDirectory() {
  const searchParams = useSearchParams();
  const paramKey = searchParams.toString();
  const initial: InitialFilters = {
    query: searchParams.get("q") ?? "",
    topic: parseInitialTopic(searchParams.get("topic")),
    difficulty: parseInitialDifficulty(searchParams.get("difficulty")),
    kind: parseInitialKind(searchParams.get("kind")),
  };

  return <ChallengeDirectoryInner key={paramKey} initial={initial} />;
}

function ChallengeDirectoryInner({ initial }: { initial: InitialFilters }) {
  const [query, setQuery] = useState(initial.query);
  const [topic, setTopic] = useState(initial.topic);
  const [difficulty, setDifficulty] = useState<"all" | ChallengeDifficulty>(
    initial.difficulty,
  );
  const [kind, setKind] = useState<"all" | ChallengeKind>(initial.kind);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PUBLIC_CHALLENGES.filter((item) => {
      if (topic !== "all" && item.topicSlug !== topic) return false;
      if (difficulty !== "all" && item.difficulty !== difficulty) return false;
      if (kind !== "all" && item.kind !== kind) return false;
      if (!q) return true;
      const topicName = getTopicBySlug(item.topicSlug)?.name.toLowerCase() ?? "";
      return (
        item.title.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q) ||
        item.functionSignature.toLowerCase().includes(q) ||
        topicName.includes(q)
      );
    });
  }, [query, topic, difficulty, kind]);

  const hasFilters =
    query.trim() !== "" ||
    topic !== "all" ||
    difficulty !== "all" ||
    kind !== "all";

  function clearFilters() {
    setQuery("");
    setTopic("all");
    setDifficulty("all");
    setKind("all");
  }

  return (
    <div className="space-y-6">
      {/* Filter toolbar */}
      <div className="grid grid-cols-1 gap-3 rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)] p-4 md:grid-cols-12">
        <div className="relative md:col-span-5">
          <label htmlFor="challenge-search" className="sr-only">
            Cari judul soal, topik, atau nama fungsi
          </label>
          <IconSearch
            size={15}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[var(--ll-text-secondary)]"
          />
          <input
            id="challenge-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari judul soal, topik, atau fungsi..."
            className="h-10 w-full rounded-[6px] border border-[var(--ll-border)] bg-[var(--ll-canvas)] pr-3 pl-9 text-[13.5px] text-[var(--ll-text)] placeholder:text-[var(--ll-text-secondary)] focus:border-[var(--ll-outline)] focus:bg-[var(--ll-surface)] focus:outline-none"
          />
        </div>

        <div className="md:col-span-3">
          <label htmlFor="topic-filter" className="sr-only">
            Filter berdasarkan topik
          </label>
          <select
            id="topic-filter"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="h-10 w-full rounded-[6px] border border-[var(--ll-border)] bg-[var(--ll-canvas)] px-3 text-[13.5px] text-[var(--ll-text)] focus:border-[var(--ll-outline)] focus:bg-[var(--ll-surface)] focus:outline-none"
          >
            <option value="all">Semua topik (7)</option>
            {PUBLIC_TOPICS.map((t) => (
              <option key={t.slug} value={t.slug}>
                {t.displayOrder}. {t.name}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3 md:col-span-4">
          <div>
            <label htmlFor="difficulty-filter" className="sr-only">
              Filter tingkat kesulitan
            </label>
            <select
              id="difficulty-filter"
              value={difficulty}
              onChange={(e) =>
                setDifficulty(e.target.value as "all" | ChallengeDifficulty)
              }
              className="h-10 w-full rounded-[6px] border border-[var(--ll-border)] bg-[var(--ll-canvas)] px-3 text-[13.5px] text-[var(--ll-text)] focus:border-[var(--ll-outline)] focus:bg-[var(--ll-surface)] focus:outline-none"
            >
              {DIFFICULTY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="kind-filter" className="sr-only">
              Filter jenis soal
            </label>
            <select
              id="kind-filter"
              value={kind}
              onChange={(e) => setKind(e.target.value as "all" | ChallengeKind)}
              className="h-10 w-full rounded-[6px] border border-[var(--ll-border)] bg-[var(--ll-canvas)] px-3 text-[13.5px] text-[var(--ll-text)] focus:border-[var(--ll-outline)] focus:bg-[var(--ll-surface)] focus:outline-none"
            >
              {KIND_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Topic quick chips */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-[12.5px]">
        <p className="text-[var(--ll-text-secondary)]">
          Menampilkan{" "}
          <span className="font-mono font-semibold text-[var(--ll-text)] tabular-nums">
            {filtered.length}
          </span>{" "}
          dari{" "}
          <span className="font-mono tabular-nums">
            {PUBLIC_CHALLENGES.length}
          </span>{" "}
          soal terbit · urutan kurikulum
        </p>

        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-1 rounded-[5px] border border-[var(--ll-border)] bg-[var(--ll-surface)] px-2.5 py-1 text-[12px] font-medium text-[var(--ll-text)] hover:border-[var(--ll-outline)] hover:bg-[var(--ll-muted)]"
          >
            <IconX size={12} />
            <span>Reset filter</span>
          </button>
        )}
      </div>

      {/* Empty state */}
      {filtered.length === 0 ? (
        <div
          role="status"
          className="rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)] px-6 py-12 text-center"
        >
          <p className="text-[15px] font-medium text-[var(--ll-text)]">
            Tidak ada soal yang cocok dengan filter saat ini.
          </p>
          <p className="mt-1.5 text-[13.5px] text-[var(--ll-text-secondary)]">
            Coba hapus kata kunci pencarian atau pilih topik lain untuk melihat
            seluruh 40 soal terbit.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 inline-flex h-9 items-center rounded-[6px] bg-[var(--ll-primary)] px-4 text-[13px] font-medium text-[var(--ll-primary-fg)] hover:bg-black"
          >
            Tampilkan semua soal
          </button>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-x-auto rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)] md:block">
            <table className="w-full border-collapse text-left text-[13.5px]">
              <thead>
                <tr className="border-b border-[var(--ll-border)] bg-[var(--ll-canvas)] text-[12px] font-medium text-[var(--ll-text-secondary)]">
                  <th scope="col" className="w-16 px-4 py-3 font-mono">
                    No
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Soal &amp; kontrak fungsi
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Topik
                  </th>
                  <th scope="col" className="w-28 px-4 py-3">
                    Level
                  </th>
                  <th scope="col" className="w-32 px-4 py-3">
                    Jenis
                  </th>
                  <th scope="col" className="w-24 px-4 py-3 text-right">
                    Estimasi
                  </th>
                  <th scope="col" className="w-40 px-4 py-3 text-right">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--ll-border)]">
                {filtered.map((item) => {
                  const topicMeta = getTopicBySlug(item.topicSlug);
                  return (
                    <tr
                      key={item.slug}
                      className="transition-colors duration-150 hover:bg-[var(--ll-canvas)]"
                    >
                      <td className="px-4 py-3.5 font-mono text-[12.5px] text-[var(--ll-text-secondary)] tabular-nums">
                        #{formatChallengeNumber(item.number)}
                      </td>
                      <td className="px-4 py-3.5">
                        <Link
                          href={`/challenges/${item.slug}`}
                          className="font-medium text-[var(--ll-text)] hover:underline underline-offset-4"
                        >
                          {item.title}
                        </Link>
                        <p className="mt-0.5 font-mono text-[11.5px] text-[var(--ll-text-secondary)]">
                          {item.functionSignature}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-[13px] text-[var(--ll-text-secondary)]">
                        {topicMeta?.name ?? item.topicSlug}
                      </td>
                      <td className="px-4 py-3.5 text-[13px] font-medium text-[var(--ll-text)]">
                        {formatDifficulty(item.difficulty)}
                      </td>
                      <td className="px-4 py-3.5 text-[13px] text-[var(--ll-text-secondary)]">
                        {formatKind(item.kind)}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-[12.5px] text-[var(--ll-text-secondary)] tabular-nums">
                        ~{item.estimatedMinutes} mnt
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-3">
                          <Link
                            href={`/challenges/${item.slug}`}
                            className="inline-flex items-center gap-1 text-[13px] font-medium text-[var(--ll-text)] hover:underline underline-offset-4"
                          >
                            <span>Detail</span>
                            <IconArrowRight size={13} />
                          </Link>
                          <a
                            href={appPath(`/app/challenges/${item.slug}`)}
                            className="text-[12px] text-[var(--ll-text-secondary)] hover:text-[var(--ll-text)]"
                          >
                            Kerjakan
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile stacked rows */}
          <ul className="divide-y divide-[var(--ll-border)] overflow-hidden rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)] md:hidden">
            {filtered.map((item) => {
              const topicMeta = getTopicBySlug(item.topicSlug);
              return (
                <li key={item.slug} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-mono text-[11.5px] text-[var(--ll-text-secondary)]">
                        #{formatChallengeNumber(item.number)} ·{" "}
                        {topicMeta?.name ?? item.topicSlug}
                      </p>
                      <Link
                        href={`/challenges/${item.slug}`}
                        className="mt-1 block text-[15.5px] font-semibold text-[var(--ll-text)] hover:underline underline-offset-4"
                      >
                        {item.title}
                      </Link>
                      <p className="mt-0.5 font-mono text-[12px] text-[var(--ll-text-secondary)]">
                        {item.functionSignature}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-[12px] text-[var(--ll-text-secondary)] tabular-nums">
                      ~{item.estimatedMinutes} mnt
                    </span>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-3 border-t border-[var(--ll-border)] pt-2.5 text-[12.5px]">
                    <span className="text-[var(--ll-text-secondary)]">
                      <strong className="font-medium text-[var(--ll-text)]">
                        {formatDifficulty(item.difficulty)}
                      </strong>{" "}
                      · {formatKind(item.kind)}
                    </span>
                    <Link
                      href={`/challenges/${item.slug}`}
                      className="inline-flex items-center gap-1 font-medium text-[var(--ll-text)]"
                    >
                      <span>Buka soal</span>
                      <IconArrowRight size={13} />
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
