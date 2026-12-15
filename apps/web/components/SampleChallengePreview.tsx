"use client";

import Link from "next/link";
import { useState } from "react";
import { IconArrowRight, IconCode2 } from "@/components/Icons";
import {
  PUBLIC_CHALLENGES,
  formatChallengeNumber,
  formatDifficulty,
  getTopicBySlug,
} from "@/lib/challenges";
import { appPath } from "@/lib/config";

const FEATURED_SLUGS = ["fizzbuzz", "two-sum", "discount-engine"];
const FEATURED_CHALLENGES = PUBLIC_CHALLENGES.filter((item) =>
  FEATURED_SLUGS.includes(item.slug),
);

export function SampleChallengePreview() {
  const [selectedSlug, setSelectedSlug] = useState<string>(
    FEATURED_CHALLENGES[0]?.slug ?? "fizzbuzz",
  );
  const active =
    FEATURED_CHALLENGES.find((item) => item.slug === selectedSlug) ??
    FEATURED_CHALLENGES[0];
  const topic = getTopicBySlug(active.topicSlug);

  return (
    <div className="mt-8 overflow-hidden rounded-[10px] border border-[var(--ll-border)] bg-[var(--ll-surface)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--ll-border)] bg-[var(--ll-canvas)] px-4 pt-3 sm:px-6">
        <div
          role="tablist"
          aria-label="Pilih contoh soal publik"
          className="-mb-px flex items-center gap-1 overflow-x-auto"
        >
          {FEATURED_CHALLENGES.map((item) => {
            const selected = item.slug === active.slug;
            return (
              <button
                key={item.slug}
                type="button"
                role="tab"
                id={`sample-tab-${item.slug}`}
                aria-selected={selected}
                aria-controls={`sample-panel-${item.slug}`}
                onClick={() => setSelectedSlug(item.slug)}
                className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-3 py-2.5 text-[13.5px] transition-colors duration-150 ${
                  selected
                    ? "border-[var(--ll-primary)] font-medium text-[var(--ll-text)]"
                    : "border-transparent text-[var(--ll-text-secondary)] hover:border-[var(--ll-border)] hover:text-[var(--ll-text)]"
                }`}
              >
                <span className="font-mono text-[11.5px] text-[var(--ll-text-secondary)]">
                  #{formatChallengeNumber(item.number)}
                </span>
                <span>{item.title}</span>
              </button>
            );
          })}
        </div>

        <span className="pb-2.5 font-mono text-[11.5px] text-[var(--ll-text-secondary)]">
          Pratinjau baca-saja · JavaScript
        </span>
      </div>

      <div
        role="tabpanel"
        id={`sample-panel-${active.slug}`}
        aria-labelledby={`sample-tab-${active.slug}`}
        className="grid grid-cols-1 lg:grid-cols-12"
      >
        <div className="border-b border-[var(--ll-border)] p-6 lg:col-span-6 lg:border-r lg:border-b-0 lg:p-7">
          <div className="flex flex-wrap items-center gap-2 text-[12.5px] text-[var(--ll-text-secondary)]">
            <span>{topic?.name ?? active.topicSlug}</span>
            <span>·</span>
            <span className="font-medium text-[var(--ll-text)]">
              {formatDifficulty(active.difficulty)}
            </span>
            <span>·</span>
            <span className="font-mono">~{active.estimatedMinutes} menit</span>
          </div>

          <h3 className="mt-2 text-[22px] font-semibold tracking-tight text-[var(--ll-text)]">
            {active.title}
          </h3>

          <p className="mt-3 text-[14px] leading-[1.65] text-[var(--ll-text)]">
            {active.statement}
          </p>

          <p className="mt-3 text-[12.5px] text-[var(--ll-text-secondary)]">
            <span className="font-medium text-[var(--ll-text)]">Batasan:</span>{" "}
            {active.constraints}
          </p>

          <div className="mt-5 space-y-2.5">
            <p className="text-[12px] font-medium text-[var(--ll-text-secondary)]">
              Contoh input &amp; output publik
            </p>
            {active.examples.map((example, idx) => (
              <div
                key={idx}
                className="rounded-[8px] border border-[var(--ll-border)] bg-[var(--ll-canvas)] px-3.5 py-2.5 font-mono text-[12.5px]"
              >
                <p className="text-[var(--ll-text-secondary)]">
                  Input:{" "}
                  <span className="text-[var(--ll-text)]">{example.input}</span>
                </p>
                <p className="mt-1 text-[var(--ll-text-secondary)]">
                  Output:{" "}
                  <span className="font-medium text-[var(--ll-text)]">
                    {example.output}
                  </span>
                </p>
                {example.explanation && (
                  <p className="mt-1 font-sans text-[11.5px] text-[var(--ll-text-secondary)]">
                    {example.explanation}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="ll-dark-surface flex flex-col justify-between bg-[var(--ll-editor-canvas)] p-6 text-[var(--ll-editor-text)] lg:col-span-6 lg:p-7">
          <div>
            <div className="flex items-center justify-between border-b border-[var(--ll-editor-border)] pb-3 text-[12px]">
              <span className="inline-flex items-center gap-2 font-mono text-[var(--ll-editor-text)]">
                <IconCode2 size={14} />
                <span>solution.js</span>
              </span>
              <code className="font-mono text-[11.5px] text-[var(--ll-editor-secondary)]">
                {active.functionSignature}
              </code>
            </div>

            <pre className="mt-4 overflow-x-auto rounded-[8px] border border-[var(--ll-editor-border)] bg-[var(--ll-editor-surface)] p-4 font-mono text-[13px] leading-[1.65] text-[var(--ll-editor-text)]">
              {active.starterCode}
            </pre>

            <p className="mt-4 text-[13px] leading-[1.55] text-[var(--ll-editor-secondary)]">
              Pratinjau ini bersifat baca-saja. Masuk ke ruang latihan untuk
              menulis solusi, menyimpan draft otomatis, dan menguji terhadap
              test case publik maupun tersembunyi di server.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[var(--ll-editor-border)] pt-5">
            <a
              href={appPath(`/app/challenges/${active.slug}`)}
              className="inline-flex h-10 items-center gap-2 rounded-[6px] bg-[var(--ll-editor-text)] px-4 text-[13.5px] font-medium text-[var(--ll-text)] transition-colors duration-150 hover:bg-white"
            >
              <span>Kerjakan di workspace</span>
              <IconArrowRight size={14} />
            </a>
            <Link
              href={`/challenges/${active.slug}`}
              className="inline-flex h-10 items-center rounded-[6px] border border-[var(--ll-editor-border)] px-4 text-[13.5px] font-medium text-[var(--ll-editor-text)] transition-colors duration-150 hover:bg-[var(--ll-editor-surface)]"
            >
              Lihat halaman soal
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
